import { models } from "@google/generative-ai";

async function listModels() {
  const modelList = await models.listModels();
  console.log(modelList);
}

listModels();
