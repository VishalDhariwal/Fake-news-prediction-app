import { useState } from "react";
import { Upload, Loader2, Sparkles, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

// Update this with your actual backend URL
const API_ENDPOINT = "https://userdevil-prediction-news.hf.space/predict";

export const PredictionInterface = () => {
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [prediction, setPrediction] = useState<any>(null);
  const { toast } = useToast();

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!image || !text.trim()) {
      toast({
        title: "Missing inputs",
        description: "Please upload an image and enter a text description",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setPrediction(null);

    try {
      const formData = new FormData();
      formData.append("image", image);
      formData.append("text", text);

      const response = await fetch(API_ENDPOINT, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Prediction failed");
      }

      const result = await response.json();
      setPrediction(result);
      
      toast({
        title: "Prediction complete",
        description: "Your model has processed the inputs successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to get prediction. Make sure your backend is running.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setImage(null);
    setImagePreview(null);
    setText("");
    setPrediction(null);
  };

  return (
    <div className="min-h-screen bg-gradient-secondary p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-primary bg-clip-text text-transparent">
            CLIP + XGBoost Predictor
          </h1>
          <p className="text-muted-foreground text-lg">
            Upload an image and enter a description to get AI-powered predictions
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <Card className="p-8 border-border bg-card/50 backdrop-blur-sm">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-3">Upload Image</label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
                    className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary transition-colors"
                  >
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="max-h-full max-w-full object-contain rounded-lg"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-muted-foreground">
                        <Upload className="w-12 h-12 mb-2" />
                        <p>Click to upload image</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-3">Text Description</label>
                <Textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Enter your text description here..."
                  className="min-h-[120px] bg-background/50 border-border"
                />
              </div>

              <div className="flex gap-3">
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-gradient-primary hover:opacity-90 transition-opacity shadow-glow"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Predict
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleReset}
                  disabled={isLoading}
                  className="border-border"
                >
                  Reset
                </Button>
              </div>
            </form>
          </Card>

          {/* Results Section */}
          <Card className="p-8 border-border bg-card/50 backdrop-blur-sm">
            <h2 className="text-2xl font-semibold mb-6 flex items-center">
              <Sparkles className="w-6 h-6 mr-2 text-primary" />
              Prediction Result
            </h2>

            {isLoading && (
              <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                <Loader2 className="w-12 h-12 animate-spin mb-4 text-primary" />
                <p>Generating embeddings and running prediction...</p>
              </div>
            )}

            {!isLoading && !prediction && (
              <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                <ImageIcon className="w-16 h-16 mb-4 opacity-50" />
                <p>Submit your inputs to see the prediction</p>
              </div>
            )}

            {!isLoading && prediction && (
              <div className="space-y-6">
                {imagePreview && (
                  <div>
                    <p className="text-sm font-medium mb-2">Uploaded Image:</p>
                    <img
                      src={imagePreview}
                      alt="Uploaded"
                      className="w-full rounded-lg border border-border"
                    />
                  </div>
                )}

                <div>
                  <p className="text-sm font-medium mb-2">Text Input:</p>
                  <p className="text-muted-foreground bg-background/50 p-4 rounded-lg border border-border">
                    {text}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-medium mb-2">Model Prediction:</p>
                  <div className="bg-gradient-primary p-6 rounded-lg">
                    <pre className="text-lg font-mono text-primary-foreground overflow-auto">
                      {JSON.stringify(prediction, null, 2)}
                    </pre>
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Backend Setup Info */}
        <Card className="mt-8 p-6 border-accent/20 bg-accent/5">
          <h3 className="font-semibold mb-2 text-accent">About</h3>
          <p className="text-sm text-muted-foreground">
            Make prediction on the Images with related Texts. It uses the clip's Vit-B-32 model for the text and images and use Xgboost for making predictions.
          </p>
        </Card>
      </div>
    </div>
  );
};
