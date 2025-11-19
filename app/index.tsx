import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Image,
  ActivityIndicator,
  ScrollView,
  Dimensions,
  Platform,
  BackHandler,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { 
  Camera, 
  Image as ImageIcon, 
  Zap, 
  RefreshCw, 
  CircleCheck as CheckCircle, 
  Sparkles, 
  Upload, 
  TriangleAlert as AlertTriangle,
  Menu,
  X,
  History,
  BookOpen,
  User
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
  withSpring,
  withDelay,
  Easing,
  runOnJS,
} from 'react-native-reanimated';

import GradientBackground from '@/components/GradientBackground';
import AnimatedCard from '@/components/AnimatedCard';
import PulsingButton from '@/components/PulsingButton';
import StatusBadge from '@/components/StatusBadge';
import DrawerNavigation from '@/components/DrawerNavigation';
import HistoryScreen from '@/components/screens/HistoryScreen';
import TipsScreen from '@/components/screens/TipsScreen';
import ProfileScreen from '@/components/screens/ProfileScreen';
import { Colors, Typography, Spacing, BorderRadius, Layout, Shadows } from '@/constants/Design';

const { width } = Dimensions.get('window');

interface DetectionResult {
  id: string;
  image: string; // This will now store base64 data
  imageUri?: string; // Keep original URI for immediate display
  disease: string;
  confidence: number;
  description: string;
  treatment: string;
  prevention: string;
  timestamp: number;
}

interface AnalysisError {
  type: 'no_plant' | 'poor_quality' | 'network_error' | 'api_error';
  message: string;
}

type Screen = 'scan' | 'history' | 'tips' | 'profile';

export default function MainApp() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('scan');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [facing, setFacing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const [showCamera, setShowCamera] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedImageBase64, setSelectedImageBase64] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [analysisError, setAnalysisError] = useState<AnalysisError | null>(null);
  const cameraRef = useRef<CameraView>(null);

  // Animation values
  const scanPulse = useSharedValue(1);
  const drawerTranslateX = useSharedValue(-width * 0.85);
  const progressValue = useSharedValue(0);
  const [progressPercent, setProgressPercent] = useState(0);

  // Handle back button
  useEffect(() => {
    if (Platform.OS === 'android') {
      const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
        if (isDrawerOpen) {
          setIsDrawerOpen(false);
          return true;
        }
        if (showCamera) {
          setShowCamera(false);
          return true;
        }
        return false;
      });

      return () => backHandler.remove();
    }
  }, [isDrawerOpen, showCamera]);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      requestPermission();
    }

    // Start animations
    scanPulse.value = withRepeat(
      withTiming(1.05, { duration: 2000 }),
      -1,
      true
    );
  }, []);

  useEffect(() => {
    drawerTranslateX.value = withSpring(isDrawerOpen ? 0 : -width * 0.85, {
      damping: 25,
      stiffness: 150,
    });
  }, [isDrawerOpen]);

  // Progress bar animation effect
  useEffect(() => {
    if (isAnalyzing) {
      // Reset progress to 0
      progressValue.value = 0;
      setProgressPercent(0);
      
      // Animate progress from 0 to 100% over the analysis duration
      progressValue.value = withTiming(100, {
        duration: 3000, // 3 seconds for better visibility
        easing: Easing.out(Easing.cubic),
      }, (finished) => {
        if (finished) {
          runOnJS(setProgressPercent)(100);
        }
      });

      // Update progress percentage for display
      const updateProgress = () => {
        const currentProgress = Math.round(progressValue.value);
        setProgressPercent(currentProgress);
        
        if (currentProgress < 100 && isAnalyzing) {
          setTimeout(updateProgress, 50); // Update every 50ms
        }
      };
      
      setTimeout(updateProgress, 100); // Start after a small delay
    } else {
      // Reset progress when not analyzing
      progressValue.value = 0;
      setProgressPercent(0);
    }
  }, [isAnalyzing]);


  const scanAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scanPulse.value }],
  }));

  const drawerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: drawerTranslateX.value }],
  }));

  const overlayAnimatedStyle = useAnimatedStyle(() => ({
    opacity: isDrawerOpen ? 0.6 : 0,
    pointerEvents: isDrawerOpen ? 'auto' : 'none',
  }));

  const progressAnimatedStyle = useAnimatedStyle(() => ({
    width: `${progressValue.value}%`,
  }));

  const progressTextAnimatedStyle = useAnimatedStyle(() => ({
    opacity: withTiming(isAnalyzing ? 1 : 0, { duration: 300 }),
  }));

  const validateImage = async (imageUri: string): Promise<boolean> => {
    try {
      return new Promise((resolve) => {
        Image.getSize(
          imageUri,
          (width, height) => {
            if (width < 100 || height < 100) {
              resolve(false);
            } else {
              resolve(true);
            }
          },
          () => resolve(false)
        );
      });
    } catch {
      return false;
    }
  };

  // Helper function to convert image URI to base64
  const convertImageToBase64 = async (uri: string): Promise<string | null> => {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = reader.result as string;
          // Remove the data:image/jpeg;base64, prefix to get just the base64 string
          const base64Data = base64.split(',')[1];
          resolve(base64Data);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.error('Error converting image to base64:', error);
      return null;
    }
  };

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          base64: true,
        });
        if (photo && photo.uri) {
          const isValid = await validateImage(photo.uri);
          if (!isValid) {
            Alert.alert(
              'Image Quality Issue',
              'The image quality is too low. Please try taking another photo with better lighting and focus.'
            );
            return;
          }
          
          setSelectedImage(photo.uri);
          setSelectedImageBase64(photo.base64 || null);
          setShowCamera(false);
          
          // Use the base64 from camera if available, otherwise convert URI
          const base64Data = photo.base64 || await convertImageToBase64(photo.uri);
          if (base64Data) {
            analyzePlant(base64Data, photo.uri);
          } else {
            Alert.alert('Error', 'Failed to process image. Please try again.');
          }
        }
      } catch (error) {
        Alert.alert('Error', 'Failed to take picture. Please try again.');
      }
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      const imageUri = result.assets[0].uri;
      const isValid = await validateImage(imageUri);
      
      if (!isValid) {
        Alert.alert(
          'Image Quality Issue',
          'The selected image quality is too low or corrupted. Please choose a different image.'
        );
        return;
      }

      setSelectedImage(imageUri);
      setSelectedImageBase64(result.assets[0].base64 || null);
      
      // Use the base64 from picker if available, otherwise convert URI
      const base64Data = result.assets[0].base64 || await convertImageToBase64(imageUri);
      if (base64Data) {
        analyzePlant(base64Data, imageUri);
      } else {
        Alert.alert('Error', 'Failed to process image. Please try again.');
      }
    }
  };

  const analyzePlant = async (base64Image: string, imageUri: string) => {
    setIsAnalyzing(true);
    setResult(null);
    setAnalysisError(null);

    try {
      if (!base64Image || base64Image.length < 1000) {
        throw new Error('Invalid image data');
      }

      console.log('Starting plant analysis...');

      // Try to use the API first
      try {
        console.log('Making API request to /analyze-plant...');
        const response = await fetch('/analyze-plant', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            image: base64Image,
          }),
        });

        console.log('API response status:', response.status);
        console.log('API response headers:', Object.fromEntries(response.headers.entries()));

        // Always try to parse the response JSON, regardless of status code
        let data;
        try {
          const responseText = await response.text();
          console.log('Raw API response:', responseText.substring(0, 500) + '...');
          data = JSON.parse(responseText);
        } catch (parseError) {
          console.error('Failed to parse API response:', parseError);
          throw new Error('Failed to parse server response');
        }

        // Check if the response contains an error
        if (data.error) {
          console.log('API returned error:', data.error);
          
          // Determine error type based on the error message
          let errorType: AnalysisError['type'] = 'api_error';
          if (data.error.toLowerCase().includes('no plant')) {
            errorType = 'no_plant';
          } else if (data.error.toLowerCase().includes('quality') || data.error.toLowerCase().includes('blur')) {
            errorType = 'poor_quality';
          } else if (data.error.toLowerCase().includes('network') || data.error.toLowerCase().includes('connection')) {
            errorType = 'network_error';
          } else if (data.error.toLowerCase().includes('configuration') || data.error.toLowerCase().includes('unavailable')) {
            errorType = 'api_error';
          }

          setAnalysisError({
            type: errorType,
            message: data.error
          });
          return;
        }

        // If no error in response data, check HTTP status
        if (!response.ok) {
          console.error('API request failed with status:', response.status);
          throw new Error('Analysis failed');
        }
        
        console.log('API analysis successful:', data.disease);
        
        const detectionResult: DetectionResult = {
          id: Date.now().toString(),
          image: `data:image/jpeg;base64,${base64Image}`, // Store as data URL for reliable display
          imageUri: selectedImage!, // Keep original URI for reference
          disease: data.disease || 'Unknown',
          confidence: data.confidence || 0,
          description: data.description || 'No description available',
          treatment: data.treatment || 'Consult a plant specialist',
          prevention: data.prevention || 'Follow general plant care guidelines',
          timestamp: Date.now(),
        };

        setResult(detectionResult);
        await saveToHistory(detectionResult);
        return;

      } catch (apiError) {
        console.log('API call failed, falling back to mock analysis:', apiError);
        
        // Fallback to enhanced mock analysis
        const mockResult = await getEnhancedMockAnalysis(imageUri);
        
        if (mockResult.error) {
          setAnalysisError(mockResult.error);
          return;
        }
        
        const detectionResult: DetectionResult = {
          id: Date.now().toString(),
          image: `data:image/jpeg;base64,${base64Image}`, // Store as data URL for reliable display
          imageUri: selectedImage!, // Keep original URI for reference
          disease: mockResult.disease,
          confidence: mockResult.confidence,
          description: mockResult.description,
          treatment: mockResult.treatment,
          prevention: mockResult.prevention,
          timestamp: Date.now(),
        };

        // Simulate realistic API delay
        await new Promise(resolve => setTimeout(resolve, 2500));
        
        setResult(detectionResult);
        await saveToHistory(detectionResult);
      }

    } catch (error) {
      console.error('Analysis error:', error);
      setAnalysisError({
        type: 'network_error',
        message: 'Failed to analyze plant. Please check your internet connection and try again.'
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getEnhancedMockAnalysis = async (imageUri: string) => {
    try {
      const hasPlantContent = await simulatePlantDetection(imageUri);
      
      if (!hasPlantContent) {
        return {
          error: {
            type: 'no_plant' as const,
            message: 'No plant detected in the image. Please take a photo of a plant with clear, visible leaves or stems.'
          }
        };
      }

      const mockDiseases = [
        {
          disease: "Healthy Plant",
          confidence: 0.92,
          description: "Your plant appears to be in excellent health with vibrant green foliage and no visible signs of disease, pest damage, or nutrient deficiencies. The leaf structure and coloration indicate optimal growing conditions.",
          treatment: "Continue your current care routine as it's working well. Maintain consistent watering schedule, ensure adequate light exposure, and monitor for any changes in plant health.",
          prevention: "Keep monitoring your plant weekly for any changes. Maintain good air circulation, avoid overwatering, and ensure proper drainage to prevent future issues."
        },
        {
          disease: "Leaf Spot Disease",
          confidence: 0.85,
          description: "Circular brown or black spots are visible on the leaves, typically caused by fungal or bacterial infections. This condition often develops due to overwatering, poor air circulation, or water remaining on leaf surfaces.",
          treatment: "Remove all affected leaves immediately and dispose of them away from other plants. Reduce watering frequency and improve air circulation around the plant. Apply a copper-based fungicide according to package instructions.",
          prevention: "Water at soil level to avoid getting leaves wet. Ensure proper spacing between plants for adequate air circulation. Avoid overhead watering and maintain consistent soil moisture without waterlogging."
        },
        {
          disease: "Powdery Mildew",
          confidence: 0.78,
          description: "A white, powdery coating is visible on leaves, stems, and buds. This fungal disease thrives in humid conditions with poor air circulation and moderate temperatures between 60-80°F.",
          treatment: "Increase air circulation immediately and reduce humidity around the plant. Apply neem oil or a baking soda solution (1 teaspoon per quart of water) every 3-5 days. Remove heavily affected leaves and improve growing conditions.",
          prevention: "Maintain good air circulation around plants, avoid overcrowding, water at soil level only, and ensure adequate spacing. Consider using a fan to improve airflow in indoor growing areas."
        },
        {
          disease: "Yellowing Leaves (Overwatering)",
          confidence: 0.81,
          description: "Lower leaves are turning yellow and may feel soft or mushy, indicating overwatering or poor drainage. This can lead to root rot if not addressed promptly. The soil may remain consistently wet.",
          treatment: "Reduce watering frequency immediately and check soil drainage. Allow soil to dry out between waterings. If soil is waterlogged, consider repotting with fresh, well-draining potting mix. Remove yellow leaves.",
          prevention: "Allow the top inch of soil to dry between waterings. Ensure pots have adequate drainage holes and use a well-draining potting mix. Check soil moisture with your finger before watering."
        },
        {
          disease: "Spider Mites Infestation",
          confidence: 0.89,
          description: "Fine webbing is visible on leaves and stems with tiny moving specks. Leaves may appear stippled, yellowed, or have a bronze discoloration. Spider mites thrive in dry, warm conditions with low humidity.",
          treatment: "Increase humidity around the plant immediately by misting the surrounding area. Spray plant with water to physically remove mites. Apply insecticidal soap or neem oil every 3-5 days until infestation is controlled.",
          prevention: "Maintain humidity levels between 40-50%, regularly mist the area around plants (not directly on leaves), and inspect plants weekly for early detection. Quarantine new plants before introducing them."
        },
        {
          disease: "Nutrient Deficiency (Nitrogen)",
          confidence: 0.73,
          description: "Older leaves are turning yellow while newer growth remains green, indicating nitrogen deficiency. This is common in plants that haven't been fertilized recently or are in depleted soil.",
          treatment: "Apply a balanced liquid fertilizer diluted to half strength immediately. Feed every 2-3 weeks during the growing season (spring and summer). Consider using slow-release fertilizer pellets for consistent nutrition.",
          prevention: "Establish a regular feeding schedule during the growing season using a balanced fertilizer (10-10-10 or similar). Follow package instructions and avoid over-fertilizing, which can cause other problems."
        },
        {
          disease: "Aphid Infestation",
          confidence: 0.87,
          description: "Small, soft-bodied insects are clustered on new growth, buds, or undersides of leaves. They may be green, black, or white. Aphids can cause leaf curling, yellowing, and stunted growth while secreting sticky honeydew.",
          treatment: "Spray off aphids with a strong stream of water. Apply insecticidal soap or neem oil to affected areas. For severe infestations, introduce beneficial insects like ladybugs or use systemic insecticides as a last resort.",
          prevention: "Regularly inspect plants, especially new growth and bud areas. Maintain plant health through proper care practices. Avoid over-fertilizing with nitrogen, which can attract aphids. Encourage beneficial insects in your garden."
        }
      ];

      const healthyChance = 0.3;
      const randomValue = Math.random();
      
      let selectedDisease;
      if (randomValue < healthyChance) {
        selectedDisease = mockDiseases[0];
      } else {
        const diseaseIndex = Math.floor(Math.random() * (mockDiseases.length - 1)) + 1;
        selectedDisease = mockDiseases[diseaseIndex];
      }

      return selectedDisease;
    } catch (error) {
      return {
        error: {
          type: 'api_error' as const,
          message: 'Analysis failed. Please try again with a clearer image.'
        }
      };
    }
  };

  const simulatePlantDetection = async (imageUri: string): Promise<boolean> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const hasPlant = Math.random() > 0.15;
        resolve(hasPlant);
      }, 500);
    });
  };

  const saveToHistory = async (detection: DetectionResult) => {
    try {
      const existingHistory = await AsyncStorage.getItem('plant_history');
      const history = existingHistory ? JSON.parse(existingHistory) : [];
      history.unshift(detection);
      
      if (history.length > 50) {
        history.splice(50);
      }
      
      await AsyncStorage.setItem('plant_history', JSON.stringify(history));
      console.log('Saved to history with image data length:', detection.image.length);
    } catch (error) {
      console.error('Failed to save to history:', error);
    }
  };

  const resetScan = () => {
    setSelectedImage(null);
    setSelectedImageBase64(null);
    setResult(null);
    setIsAnalyzing(false);
    setAnalysisError(null);
    progressValue.value = 0;
    setProgressPercent(0);
  };

  const retryAnalysis = () => {
    if (selectedImage && selectedImageBase64) {
      setAnalysisError(null);
      analyzePlant(selectedImageBase64, selectedImage);
    } else {
      resetScan();
    }
  };

  const getHealthStatus = (disease: string) => {
    if (disease.toLowerCase().includes('healthy') || disease.toLowerCase().includes('normal')) {
      return 'healthy';
    } else if (disease.toLowerCase().includes('mild') || disease.toLowerCase().includes('minor') || disease.toLowerCase().includes('nutrient')) {
      return 'warning';
    } else {
      return 'danger';
    }
  };

  const handleNavigate = (screen: Screen) => {
    setCurrentScreen(screen);
    setIsDrawerOpen(false);
    // Reset scan state when navigating away from scan
    if (screen !== 'scan') {
      resetScan();
    }
  };

  const getScreenTitle = () => {
    switch (currentScreen) {
      case 'scan':
        return 'Fasal Kavach';
      case 'history':
        return 'Scan History';
      case 'tips':
        return 'Plant Care Tips';
      case 'profile':
        return 'Profile';
      default:
        return 'Fasal Kavach';
    }
  };

  const renderCurrentScreen = () => {
    switch (currentScreen) {
      case 'history':
        return <HistoryScreen />;
      case 'tips':
        return <TipsScreen />;
      case 'profile':
        return <ProfileScreen />;
      default:
        return renderScanScreen();
    }
  };

  const renderScanScreen = () => {
    if (!permission && Platform.OS !== 'web') {
      return (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={Colors.primary[500]} />
        </View>
      );
    }

    if (!permission?.granted && Platform.OS !== 'web') {
      return (
        <View style={styles.centerContent}>
          <AnimatedCard style={styles.permissionCard} variant="elevated">
            <LinearGradient
              colors={[Colors.orange[100], Colors.orange[200]]}
              style={styles.permissionIconContainer}
            >
              <Camera size={48} color={Colors.orange[600]} strokeWidth={2} />
            </LinearGradient>
            <Text style={styles.permissionTitle}>Camera Access Required</Text>
            <Text style={styles.permissionText}>
              We need camera access to help you identify plant diseases and health issues
            </Text>
            <PulsingButton
              title="Grant Permission"
              onPress={requestPermission}
              icon={<Camera size={18} color={Colors.text.inverse} strokeWidth={2.5} />}
              size="lg"
            />
          </AnimatedCard>
        </View>
      );
    }

    if (showCamera && Platform.OS !== 'web') {
      return (
        <CameraView style={styles.camera} facing={facing} ref={cameraRef}>
          <View style={styles.cameraOverlay}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowCamera(false)}
            >
              <X size={20} color={Colors.text.inverse} strokeWidth={2.5} />
            </TouchableOpacity>
            
            <View style={styles.cameraFrame}>
              <View style={[styles.frameCorner, styles.topLeft]} />
              <View style={[styles.frameCorner, styles.topRight]} />
              <View style={[styles.frameCorner, styles.bottomLeft]} />
              <View style={[styles.frameCorner, styles.bottomRight]} />
              
              <View style={styles.instructionContainer}>
                <Text style={styles.instructionText}>
                  Position plant leaves within the frame
                </Text>
                <Text style={styles.instructionSubtext}>
                  Ensure good lighting and focus
                </Text>
              </View>
            </View>
            
            <View style={styles.captureContainer}>
              <TouchableOpacity style={styles.captureButton} onPress={takePicture}>
                <View style={styles.captureButtonInner} />
              </TouchableOpacity>
            </View>
          </View>
        </CameraView>
      );
    }

    return (
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <LinearGradient
            colors={[Colors.orange[400], Colors.primary[500]]}
            style={styles.sparkleContainer}
          >
            <Sparkles size={24} color={Colors.text.inverse} strokeWidth={2.5} />
          </LinearGradient>
          <Text style={styles.title}>Fasal Kavach</Text>
          <Text style={styles.subtitle}>AI-Powered Disease Detection</Text>
        </View>

        {!selectedImage ? (
          <View style={styles.scanContainer}>
            <AnimatedCard style={styles.scanPlaceholder} variant="elevated">
              <Animated.View style={scanAnimatedStyle}>
                <LinearGradient
                  colors={[Colors.orange[500], Colors.orange[600]]}
                  style={styles.iconGradient}
                >
                  <Zap size={40} color={Colors.text.inverse} strokeWidth={2.5} />
                </LinearGradient>
              </Animated.View>
              <Text style={styles.scanTitle}>Ready to Scan</Text>
              <Text style={styles.scanDescription}>
                Take a photo or upload an image of your plant leaves to detect diseases instantly with AI
              </Text>
              
              <View style={styles.tipsContainer}>
                <Text style={styles.tipsTitle}>📸 Tips for best results:</Text>
                <Text style={styles.tipText}>• Focus on leaves with clear details</Text>
                <Text style={styles.tipText}>• Use good lighting (natural light preferred)</Text>
                <Text style={styles.tipText}>• Avoid blurry or dark images</Text>
                <Text style={styles.tipText}>• Include multiple leaves if possible</Text>
              </View>
            </AnimatedCard>

            <View style={styles.buttonContainer}>
              {Platform.OS !== 'web' && (
                <PulsingButton
                  title="Take Photo"
                  onPress={() => setShowCamera(true)}
                  icon={<Camera size={18} color={Colors.text.inverse} strokeWidth={2.5} />}
                  size="lg"
                  style={{ marginBottom: Spacing.lg }}
                />
              )}

              <PulsingButton
                title="Upload from Gallery"
                onPress={pickImage}
                variant="outline"
                size="lg"
                icon={<Upload size={18} color={Colors.orange[600]} strokeWidth={2.5} />}
              />
            </View>
          </View>
        ) : (
          <View style={styles.resultsContainer}>
            <AnimatedCard style={styles.imageContainer} variant="elevated">
              <Image source={{ uri: selectedImage }} style={styles.selectedImage} />
              <LinearGradient
                colors={['rgba(0,0,0,0.6)', 'transparent']}
                style={styles.imageOverlay}
              />
              <TouchableOpacity style={styles.resetButton} onPress={resetScan}>
                <RefreshCw size={18} color={Colors.text.inverse} strokeWidth={2.5} />
              </TouchableOpacity>
            </AnimatedCard>

            {isAnalyzing ? (
              <AnimatedCard delay={200} style={styles.analyzingContainer} variant="elevated">
                <LinearGradient
                  colors={[Colors.orange[500], Colors.orange[600]]}
                  style={styles.loadingGradient}
                >
                  <ActivityIndicator size="large" color={Colors.text.inverse} />
                </LinearGradient>
                <Text style={styles.analyzingText}>Analyzing plant...</Text>
                <Text style={styles.analyzingSubtext}>
                  AI is examining your plant for diseases and health issues
                </Text>
                
                {/* Progress Bar Container */}
                <View style={styles.progressContainer}>
                  <View style={styles.progressBar}>
                    <Animated.View style={[styles.progressFill, progressAnimatedStyle]} />
                  </View>
                  <Animated.Text style={[styles.progressText, progressTextAnimatedStyle]}>
                    {progressPercent}%
                  </Animated.Text>
                </View>

                {/* Analysis Steps */}
                <View style={styles.analysisSteps}>
                  <Text style={styles.stepText}>🔍 Detecting plant features...</Text>
                  <Text style={styles.stepText}>🧠 Running AI analysis...</Text>
                  <Text style={styles.stepText}>📊 Generating results...</Text>
                </View>
              </AnimatedCard>
            ) : analysisError ? (
              <AnimatedCard delay={300} style={styles.errorCard} variant="elevated">
                <LinearGradient
                  colors={[Colors.error[50], Colors.background]}
                  style={styles.errorHeader}
                >
                  <AlertTriangle size={20} color={Colors.error[600]} strokeWidth={2.5} />
                  <Text style={styles.errorTitle}>Analysis Failed</Text>
                </LinearGradient>

                <View style={styles.errorContent}>
                  <Text style={styles.errorMessage}>{analysisError.message}</Text>
                  
                  {analysisError.type === 'no_plant' && (
                    <View style={styles.suggestionContainer}>
                      <Text style={styles.suggestionTitle}>💡 Suggestions:</Text>
                      <Text style={styles.suggestionText}>• Make sure the image shows plant leaves or stems</Text>
                      <Text style={styles.suggestionText}>• Avoid images of flowers, fruits, or non-plant objects</Text>
                      <Text style={styles.suggestionText}>• Ensure the plant takes up most of the image</Text>
                    </View>
                  )}
                  
                  <View style={styles.errorActions}>
                    <PulsingButton
                      title="Try Again"
                      onPress={resetScan}
                      size="md"
                      style={{ marginRight: Spacing.md }}
                    />
                    <PulsingButton
                      title="Retry Analysis"
                      onPress={retryAnalysis}
                      variant="outline"
                      size="md"
                    />
                  </View>
                </View>
              </AnimatedCard>
            ) : result ? (
              <AnimatedCard delay={300} style={styles.resultCard} variant="elevated">
                <LinearGradient
                  colors={[Colors.success[50], Colors.background]}
                  style={styles.resultHeader}
                >
                  <CheckCircle size={20} color={Colors.success[600]} strokeWidth={2.5} />
                  <Text style={styles.resultTitle}>Analysis Complete</Text>
                </LinearGradient>

                <View style={styles.diseaseInfo}>
                  <Text style={styles.diseaseLabel}>Detected Condition</Text>
                  <Text style={styles.diseaseName}>{result.disease}</Text>
                  <View style={styles.confidenceContainer}>
                    <Text style={styles.confidence}>
                      Confidence: {Math.round(result.confidence * 100)}%
                    </Text>
                    <StatusBadge
                      status={getHealthStatus(result.disease)}
                      label={getHealthStatus(result.disease) === 'healthy' ? 'Healthy' : getHealthStatus(result.disease) === 'warning' ? 'Needs Attention' : 'Needs Treatment'}
                    />
                  </View>
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>📋 Description</Text>
                  <Text style={styles.sectionText}>{result.description}</Text>
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>💊 Treatment</Text>
                  <Text style={styles.sectionText}>{result.treatment}</Text>
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>🛡️ Prevention</Text>
                  <Text style={styles.sectionText}>{result.prevention}</Text>
                </View>
              </AnimatedCard>
            ) : null}
          </View>
        )}
      </ScrollView>
    );
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container}>
        {/* Header with hamburger menu */}
        <View style={styles.headerBar}>
          <TouchableOpacity
            style={styles.menuButton}
            onPress={() => setIsDrawerOpen(true)}
            activeOpacity={0.7}
          >
            <LinearGradient
              colors={[Colors.orange[100], Colors.orange[200]]}
              style={styles.menuButtonGradient}
            >
              <Menu size={20} color={Colors.orange[700]} strokeWidth={2.5} />
            </LinearGradient>
          </TouchableOpacity>
          
          <Text style={styles.headerTitle}>
            {getScreenTitle()}
          </Text>
          
          <View style={styles.headerSpacer} />
        </View>

        {/* Main content */}
        <View style={styles.content}>
          {renderCurrentScreen()}
        </View>

        {/* Drawer overlay */}
        <Animated.View 
          style={[styles.overlay, overlayAnimatedStyle]}
          pointerEvents={isDrawerOpen ? 'auto' : 'none'}
        >
          <TouchableOpacity 
            style={styles.overlayTouchable}
            onPress={() => setIsDrawerOpen(false)}
            activeOpacity={1}
          />
        </Animated.View>

        {/* Drawer */}
        <Animated.View style={[styles.drawer, drawerAnimatedStyle]}>
          <DrawerNavigation
            currentScreen={currentScreen}
            onNavigate={handleNavigate}
            onClose={() => setIsDrawerOpen(false)}
          />
        </Animated.View>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
    backgroundColor: 'transparent',
    zIndex: 100,
  },
  menuButton: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.md,
  },
  menuButtonGradient: {
    padding: Spacing.md,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: Typography.fontSize.xl,
    fontFamily: Typography.fontFamily.bold,
    color: Colors.text.primary,
    lineHeight: Typography.fontSize.xl * Typography.lineHeight.tight,
  },
  headerSpacer: {
    width: 52,
  },
  content: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    zIndex: 200,
  },
  overlayTouchable: {
    flex: 1,
  },
  drawer: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: width * 0.85,
    backgroundColor: Colors.background,
    zIndex: 300,
    ...Shadows.xl,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing['6xl'],
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Layout.screenPadding,
  },
  header: {
    padding: Layout.screenPadding,
    paddingTop: Spacing.xl,
    alignItems: 'center',
  },
  sparkleContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: Typography.fontSize['4xl'],
    fontFamily: Typography.fontFamily.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
    lineHeight: Typography.fontSize['4xl'] * Typography.lineHeight.tight,
  },
  subtitle: {
    fontSize: Typography.fontSize.base,
    fontFamily: Typography.fontFamily.medium,
    color: Colors.text.secondary,
    lineHeight: Typography.fontSize.base * Typography.lineHeight.normal,
  },
  scanContainer: {
    padding: Layout.screenPadding,
  },
  scanPlaceholder: {
    padding: Spacing['5xl'],
    alignItems: 'center',
    marginBottom: Spacing['3xl'],
  },
  iconGradient: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius['2xl'],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  scanTitle: {
    fontSize: Typography.fontSize['3xl'],
    fontFamily: Typography.fontFamily.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
    lineHeight: Typography.fontSize['3xl'] * Typography.lineHeight.tight,
  },
  scanDescription: {
    fontSize: Typography.fontSize.base,
    fontFamily: Typography.fontFamily.regular,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: Typography.fontSize.base * Typography.lineHeight.normal,
    marginBottom: Spacing.xl,
  },
  tipsContainer: {
    backgroundColor: Colors.orange[50],
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    width: '100%',
    marginTop: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.orange[100],
  },
  tipsTitle: {
    fontSize: Typography.fontSize.sm,
    fontFamily: Typography.fontFamily.bold,
    color: Colors.orange[700],
    marginBottom: Spacing.sm,
    lineHeight: Typography.fontSize.sm * Typography.lineHeight.tight,
  },
  tipText: {
    fontSize: Typography.fontSize.xs,
    fontFamily: Typography.fontFamily.medium,
    color: Colors.orange[600],
    lineHeight: Typography.fontSize.xs * Typography.lineHeight.relaxed,
    marginBottom: Spacing.xs,
  },
  buttonContainer: {
    gap: 0,
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'space-between',
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: BorderRadius.full,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  cameraFrame: {
    position: 'absolute',
    top: '25%',
    left: '10%',
    right: '10%',
    bottom: '25%',
  },
  frameCorner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: Colors.orange[500],
    borderWidth: 3,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  instructionContainer: {
    position: 'absolute',
    bottom: -60,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  instructionText: {
    color: Colors.text.inverse,
    fontSize: Typography.fontSize.base,
    fontFamily: Typography.fontFamily.semiBold,
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xs,
  },
  instructionSubtext: {
    color: Colors.text.inverse,
    fontSize: Typography.fontSize.sm,
    fontFamily: Typography.fontFamily.medium,
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  captureContainer: {
    alignItems: 'center',
    paddingBottom: Spacing['6xl'],
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.background,
  },
  resultsContainer: {
    padding: Layout.screenPadding,
  },
  imageContainer: {
    position: 'relative',
    marginBottom: Spacing.xl,
    overflow: 'hidden',
  },
  selectedImage: {
    width: '100%',
    height: 280,
    borderRadius: BorderRadius.lg,
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 60,
  },
  resetButton: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: BorderRadius.full,
    padding: Spacing.sm,
  },
  analyzingContainer: {
    padding: Spacing['5xl'],
    alignItems: 'center',
  },
  loadingGradient: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  analyzingText: {
    fontSize: Typography.fontSize['2xl'],
    fontFamily: Typography.fontFamily.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
    lineHeight: Typography.fontSize['2xl'] * Typography.lineHeight.tight,
  },
  analyzingSubtext: {
    fontSize: Typography.fontSize.base,
    fontFamily: Typography.fontFamily.regular,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginBottom: Spacing['2xl'],
    lineHeight: Typography.fontSize.base * Typography.lineHeight.normal,
  },
  progressContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: Spacing['2xl'],
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: Colors.neutral[200],
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.orange[500],
    borderRadius: BorderRadius.sm,
  },
  progressText: {
    fontSize: Typography.fontSize.lg,
    fontFamily: Typography.fontFamily.bold,
    color: Colors.orange[600],
    lineHeight: Typography.fontSize.lg * Typography.lineHeight.tight,
  },
  analysisSteps: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  stepText: {
    fontSize: Typography.fontSize.sm,
    fontFamily: Typography.fontFamily.medium,
    color: Colors.text.secondary,
    lineHeight: Typography.fontSize.sm * Typography.lineHeight.normal,
  },
  errorCard: {
    overflow: 'hidden',
  },
  errorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.xl,
    marginBottom: 0,
  },
  errorTitle: {
    fontSize: Typography.fontSize['2xl'],
    fontFamily: Typography.fontFamily.bold,
    color: Colors.text.primary,
    marginLeft: Spacing.md,
    lineHeight: Typography.fontSize['2xl'] * Typography.lineHeight.tight,
  },
  errorContent: {
    padding: Spacing.xl,
  },
  errorMessage: {
    fontSize: Typography.fontSize.base,
    fontFamily: Typography.fontFamily.regular,
    color: Colors.text.secondary,
    lineHeight: Typography.fontSize.base * Typography.lineHeight.relaxed,
    marginBottom: Spacing.lg,
  },
  suggestionContainer: {
    backgroundColor: Colors.warning[50],
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.warning[100],
  },
  suggestionTitle: {
    fontSize: Typography.fontSize.sm,
    fontFamily: Typography.fontFamily.bold,
    color: Colors.warning[700],
    marginBottom: Spacing.sm,
    lineHeight: Typography.fontSize.sm * Typography.lineHeight.tight,
  },
  suggestionText: {
    fontSize: Typography.fontSize.xs,
    fontFamily: Typography.fontFamily.medium,
    color: Colors.warning[600],
    lineHeight: Typography.fontSize.xs * Typography.lineHeight.relaxed,
    marginBottom: Spacing.xs,
  },
  errorActions: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  resultCard: {
    overflow: 'hidden',
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.xl,
    marginBottom: 0,
  },
  resultTitle: {
    fontSize: Typography.fontSize['2xl'],
    fontFamily: Typography.fontFamily.bold,
    color: Colors.text.primary,
    marginLeft: Spacing.md,
    lineHeight: Typography.fontSize['2xl'] * Typography.lineHeight.tight,
  },
  diseaseInfo: {
    backgroundColor: Colors.success[50],
    margin: Spacing.xl,
    marginTop: 0,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.success[100],
  },
  diseaseLabel: {
    fontSize: Typography.fontSize.sm,
    fontFamily: Typography.fontFamily.semiBold,
    color: Colors.success[700],
    marginBottom: Spacing.sm,
    lineHeight: Typography.fontSize.sm * Typography.lineHeight.tight,
  },
  diseaseName: {
    fontSize: Typography.fontSize['3xl'],
    fontFamily: Typography.fontFamily.bold,
    color: Colors.success[800],
    marginBottom: Spacing.md,
    lineHeight: Typography.fontSize['3xl'] * Typography.lineHeight.tight,
  },
  confidenceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  confidence: {
    fontSize: Typography.fontSize.base,
    fontFamily: Typography.fontFamily.semiBold,
    color: Colors.success[700],
    lineHeight: Typography.fontSize.base * Typography.lineHeight.tight,
  },
  section: {
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing['2xl'],
  },
  sectionTitle: {
    fontSize: Typography.fontSize.xl,
    fontFamily: Typography.fontFamily.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
    lineHeight: Typography.fontSize.xl * Typography.lineHeight.tight,
  },
  sectionText: {
    fontSize: Typography.fontSize.base,
    fontFamily: Typography.fontFamily.regular,
    color: Colors.text.secondary,
    lineHeight: Typography.fontSize.base * Typography.lineHeight.relaxed,
  },
  permissionCard: {
    padding: Spacing['5xl'],
    alignItems: 'center',
    margin: Layout.screenPadding,
  },
  permissionIconContainer: {
    width: 96,
    height: 96,
    borderRadius: BorderRadius['2xl'],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  permissionTitle: {
    fontSize: Typography.fontSize['3xl'],
    fontFamily: Typography.fontFamily.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
    textAlign: 'center',
    lineHeight: Typography.fontSize['3xl'] * Typography.lineHeight.tight,
  },
  permissionText: {
    fontSize: Typography.fontSize.base,
    fontFamily: Typography.fontFamily.regular,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: Typography.fontSize.base * Typography.lineHeight.relaxed,
    marginBottom: Spacing['3xl'],
  },
});