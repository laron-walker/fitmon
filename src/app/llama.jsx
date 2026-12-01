import { File, Paths } from "expo-file-system";
import { initLlama, loadLlamaModelInfo } from "llama.rn";
import { createContext, useContext, useEffect, useState } from "react";

const GlobalLlama = createContext(null);

export const LlamaProvider = ({ children }) => {
    const [context, setContext] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const modelURL = 'https://huggingface.co/mradermacher/Qwen3-VL-2B-Instruct-GGUF/resolve/main/Qwen3-VL-2B-Instruct.Q4_K_M.gguf';
    const MultiModalURL = 'https://huggingface.co/mradermacher/Qwen3-VL-2B-Instruct-GGUF/resolve/main/Qwen3-VL-2B-Instruct.mmproj-Q8_0.gguf';

    const getModelPath = async () => {
        const file = new File(Paths.document, "Qwen3-VL-2B-Instruct.Q4_K_M.gguf");
        const MIN_SIZE = 1_100_000_000;
        if (file.exists && file.size < MIN_SIZE) {
            file.delete();
        }
        if (!file.exists) {
            await File.downloadFileAsync(modelURL, file);
        }
        return file.uri.replace('file://', '');
    }

    const getMultiModalPath = async () => {
        const mmFile = new File(Paths.document, "Qwen3-VL-2B-Instruct.mmproj-Q8_0.gguf");
        const MM_MIN_SIZE = 400_000_000;
        if ((mmFile.exists && mmFile.size < MM_MIN_SIZE)) {
            mmFile.delete();
        }
        if (!mmFile.exists) {
            await File.downloadFileAsync(MultiModalURL, mmFile);
        }
        return (mmFile.uri.replace('file://', ''));
    }

    useEffect(() => {
        let llamaContext = null;
        async function setupLlama() {
            try {
                const path = await getModelPath();
                console.log(await loadLlamaModelInfo(path));
                llamaContext = await initLlama({
                    model: path,
                    n_ctx: 2048,
                    n_gpu_layers: 50,
                    flash_attn: true,
                    n_threads: 2,
                });

                console.log('ctx keys:', Object.keys(llamaContext));
                console.log('proto:', Object.getOwnPropertyNames(Object.getPrototypeOf(llamaContext)));
                console.log('initMultimodal type:', typeof llamaContext.initMultimodal);

                const mmPath = await getMultiModalPath();
                const success = await llamaContext.initMultimodal({
                    path: mmPath,
                    use_gpu: true,
                });
                if (success) {
                    const support = await llamaContext.getMultimodalSupport();
                    console.log(`Vision support: `, support.vision)
                }
                setContext(llamaContext);
            } catch (err) {
                console.log(String(err?.stack));
                setError(err);
            } finally {
                setLoading(false);
            }
        }

        setupLlama();

        return () => {
            if (llamaContext) {
                console.log("closing..");
                llamaContext?.releaseMultimodal();
                llamaContext?.release();
            }
        };
    }, []);

    return (
        <GlobalLlama.Provider value={{ context, loading, error }}>
            {children}
        </GlobalLlama.Provider>
    );
};

export const useLlama = () => useContext(GlobalLlama);

