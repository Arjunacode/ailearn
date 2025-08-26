import randomIp from "./randomIp";
import { ImgModels, ImgResult, imgModels } from "./types";
import { HfInference } from '@huggingface/inference';

type GIMGProps = {
  model?: ImgModels;
  prompt?: string;
  amount?: number;
  negativePrompt?: string;
  guidanceScale?: number;
  numInferenceSteps?: number;
  width?: number;
  height?: number;
};

type AdvancedImageOptions = {
  negativePrompt?: string;
  guidanceScale?: number;
  numInferenceSteps?: number;
  width?: number;
  height?: number;
  seed?: number;
};
const censoredContent = "iiigAooooAKKKKAC".repeat(339);

function convertBlobToBase64(blob: Blob) {
  return new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve(reader.result as string);
    };

    reader.readAsDataURL(blob);
  });
}

export async function generate(prompt: string, model: ImgModels, options?: AdvancedImageOptions) {
  try {
    // Create HfInference instance
    const hf = new HfInference(import.meta.env.VITE_HUGGINGFACE_TOKEN);
    
    // Enhanced parameters inspired by diffusers
    const parameters = {
      width: options?.width || 1024,
      height: options?.height || 1024,
      guidance_scale: options?.guidanceScale || 7.5,
      num_inference_steps: options?.numInferenceSteps || 50,
      negative_prompt: options?.negativePrompt || "",
      seed: options?.seed || Math.floor(Math.random() * 1000000),
    };

    // Enhanced prompt with quality tags (diffusers-style)
    const enhancedPrompt = `${prompt}, masterpiece, best quality, highly detailed, 8k, sharp focus`;
    
    // Fallback to original method if HfInference doesn't work
    try {
      // Use text-to-image generation
      const response = await hf.textToImage({
        model: model,
        inputs: enhancedPrompt,
        parameters: parameters
      });
      
      // Convert response to blob if it's not already
      let blob: Blob;
      if (response && typeof response === 'object' && 'type' in response) {
        blob = response as Blob;
      } else {
        blob = new Blob([response as BlobPart]);
      }
      
      const imgRes = URL.createObjectURL(blob);
      const _res: ImgResult = {
        model,
        prompt: prompt ?? "",
        img: imgRes,
        censored: (await convertBlobToBase64(blob)).includes(censoredContent),
        regenerating: false,
      } as ImgResult;
      
      return _res;
    } catch (hfError) {
      console.log('HfInference failed, falling back to original method:', hfError);
      
      // Fallback to original fetch method
      const data = {
        headers: {
          authorization: `Bearer ${import.meta.env.VITE_HUGGINGFACE_TOKEN}`,
          "content-type": "application/json",
          "cache-control": "no-cache",
          pragma: "no-cache",
          "x-forwarded-for": randomIp(),
          "x-use-cache": "false",
          "x-wait-for-model": "true",
        },
        body: JSON.stringify({
          inputs: enhancedPrompt,
          parameters: parameters,
        }),
        method: "POST",
      };
      
      const url = `https://api-inference.huggingface.co/models/${model}`;
      const fetchResult = await fetch(url, data);
      const blob = await fetchResult.blob();

      if (blob.type === "application/json") {
        return {
          model,
          prompt: prompt ?? "",
          img: null,
          censored: false,
          regenerating: false,
        };
      }

      const imgRes = URL.createObjectURL(blob);
      const _res: ImgResult = {
        model,
        prompt: prompt ?? "",
        img: imgRes,
        censored: (await convertBlobToBase64(blob)).includes(censoredContent),
        regenerating: false,
      } as ImgResult;

      return _res;
    }
  } catch (err) {
    console.log(`Error generate: ${err}`);
    return {
      model,
      prompt: prompt ?? "",
      img: null,
      censored: false,
      regenerating: false,
    };
  }
}

export default async function generateImage(
  props: GIMGProps,
  setResults: React.Dispatch<React.SetStateAction<ImgResult[]>>,
  setResultsLoaded: React.Dispatch<React.SetStateAction<boolean>>
) {
  if (typeof props.prompt != "string") {
    return {
      code: 400,
      data: {
        status: "error",
        message: "prompt must a string!",
      },
    };
  }

  if (!props.prompt?.length) {
    return {
      code: 400,
      data: {
        status: "error",
        message: "prompt is required!",
      },
    };
  }

  if (props.amount && isNaN(props.amount)) {
    return {
      code: 400,
      data: {
        status: "error",
        message: "amount must a number.",
      },
    };
  }

  if (props.model && typeof props.model != "string") {
    return {
      code: 400,
      data: {
        status: "error",
        message: "model must a string.",
      },
    };
  }

  if (props.model && !imgModels.includes(props.model)) {
    return {
      code: 400,
      data: {
        status: "error",
        message: "Invalid model.",
      },
    };
  }

  const model: string | null = (props.model as string) || null;
  const amountProps: number = props.amount ?? 1;
  const amount: number =
    amountProps < 1 ? 1 : amountProps > 4 ? 4 : amountProps;

  const results: ImgResult[] = [];

  await Promise.all(
    Array(amount)
      .fill(0)
      .map(async () => {
        const usedModel: string =
          model || imgModels[Math.floor(Math.random() * imgModels.length)];
        try {
          const _res: ImgResult = await generate(
            props.prompt ?? "",
            usedModel as ImgModels,
            {
              negativePrompt: props.negativePrompt,
              guidanceScale: props.guidanceScale,
              numInferenceSteps: props.numInferenceSteps,
              width: props.width,
              height: props.height,
            }
          );
          setResults([...results, _res]);
          results.push(_res);
        } catch (err) {
          console.log(err);
          setResults([
            ...results,
            {
              prompt: props.prompt ?? "",
              model: usedModel as ImgModels,
              img: null,
              censored: false,
              regenerating: false,
            },
          ]);
          results.push({
            prompt: props.prompt ?? "",
            model: usedModel as ImgModels,
            img: null,
            censored: false,
            regenerating: false,
          });
        } finally {
          setResultsLoaded(true);
        }
      })
  );

  return {
    code: 200,
    data: {
      status: "success",
      result: results,
    },
  };
}
