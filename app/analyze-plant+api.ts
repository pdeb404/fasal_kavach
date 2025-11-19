import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(request: Request) {
  try {
    const { image } = await request.json();

    if (!image) {
      return new Response(JSON.stringify({ error: "No image provided" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (typeof image !== "string" || image.length < 1000) {
      return new Response(
        JSON.stringify({ error: "Invalid image data provided" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    console.log("Environment check:", {
      hasProcessEnv:
        typeof process !== "undefined" && typeof process.env !== "undefined",
      envKeys:
        typeof process !== "undefined" && typeof process.env !== "undefined"
          ? Object.keys(process.env).filter((key) => key.includes("GEMINI"))
          : [],
      nodeEnv:
        typeof process !== "undefined" ? process.env.NODE_ENV : "undefined",
    });

    // Access API key from environment
    let apiKey: string | undefined;

    if (typeof process !== "undefined" && process.env) {
      apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
    }

    console.log("API Key check:", {
      hasApiKey: !!apiKey,
      keyLength: apiKey ? apiKey.length : 0,
      isPlaceholder: apiKey === "your_gemini_api_key_here",
      keyPrefix: apiKey ? apiKey.substring(0, 10) + "..." : "none",
    });

    if (!apiKey || apiKey.trim() === "" || apiKey === "your_gemini_api_key_here") {
      console.error("Gemini API key not configured properly");
      return new Response(
        JSON.stringify({
          error:
            "Server configuration error: AI service unavailable. Please ensure GEMINI_API_KEY is set.",
        }),
        {
          status: 503,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
          },
        }
      );
    }

    try {
      console.log("Initializing Gemini AI...");
      const genAI = new GoogleGenerativeAI(apiKey);

      // ...existing code...
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
      // ...existing code...


      const prompt = `
        You are an expert plant pathologist. Analyze this plant image carefully for diseases, pests, or health issues.
        
        IMPORTANT: First determine if this image actually contains a plant. If you don't see clear plant material (leaves, stems, flowers, etc.), respond with:
        {
          "error": "No plant detected in the image. Please provide an image that clearly shows plant leaves, stems, or other plant parts."
        }
        
        If you do see a plant, provide a JSON response with this exact structure:
        {
          "disease": "Name of the condition or 'Healthy Plant'",
          "confidence": number between 0 and 1,
          "description": "Detailed description of the condition and what you observe",
          "treatment": "Specific, actionable treatment recommendations",
          "prevention": "Detailed prevention tips for the future"
        }
        
        Focus on common plant diseases like:
        - Leaf spot diseases (fungal/bacterial)
        - Powdery mildew
        - Rust diseases
        - Bacterial infections
        - Viral diseases
        - Pest infestations (aphids, spider mites, etc.)
        - Nutrient deficiencies
        - Environmental stress (overwatering, underwatering, light issues)
        
        Be specific and provide actionable advice. If the plant appears healthy, say so with confidence.
        Only analyze what you can clearly see in the image.
      `;

      const imagePart = {
        inlineData: {
          data: image,
          mimeType: "image/jpeg",
        },
      };

      console.log("Sending request to Gemini...");
      console.log("Using model:", model.model);
      const result = await model.generateContent([prompt, imagePart]);
      const response = await result.response;
      const text = response.text();

      console.log("Received response from Gemini:", text.substring(0, 200) + "...");

      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        console.error("Invalid response format from Gemini:", text);
        throw new Error("Invalid response format from Gemini");
      }

      const analysisResult = JSON.parse(jsonMatch[0]);

      if (analysisResult.error) {
        return new Response(JSON.stringify(analysisResult), {
          status: 400,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
          },
        });
      }

      if (
        !analysisResult.disease ||
        typeof analysisResult.confidence !== "number"
      ) {
        console.error("Invalid response structure from Gemini:", analysisResult);
        throw new Error("Invalid response structure from Gemini");
      }

      console.log("Successfully analyzed plant:", analysisResult.disease);

      return new Response(JSON.stringify(analysisResult), {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      });
    } catch (geminiError) {
      console.error("Gemini API error details:", {
        error: geminiError,
        message:
          geminiError instanceof Error ? geminiError.message : "Unknown error",
        stack:
          geminiError instanceof Error ? geminiError.stack : "No stack trace",
      });

      if (geminiError instanceof Error) {
        if (
          geminiError.message.includes("API_KEY") ||
          geminiError.message.includes("authentication") ||
          geminiError.message.includes("401") ||
          geminiError.message.includes("403")
        ) {
          return new Response(
            JSON.stringify({
              error:
                "Server configuration error: Invalid API credentials. Please check your Gemini API key.",
            }),
            {
              status: 503,
              headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*",
              },
            }
          );
        }

        if (
          geminiError.message.includes("quota") ||
          geminiError.message.includes("limit")
        ) {
          return new Response(
            JSON.stringify({
              error: "AI service quota exceeded. Please try again later.",
            }),
            {
              status: 503,
              headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*",
              },
            }
          );
        }
      }

      return new Response(
        JSON.stringify({
          error:
            "AI analysis service is temporarily unavailable. Please try again in a few moments.",
        }),
        {
          status: 503,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
          },
        }
      );
    }
  } catch (error) {
    console.error("Error analyzing plant:", error);
    return new Response(
      JSON.stringify({
        error:
          "Server error occurred while processing your request. Please try again.",
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }
}

export async function OPTIONS(request: Request) {
  return new Response(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
