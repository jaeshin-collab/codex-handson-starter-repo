const { useEffect, useState } = React;

const API_BASE_URL = (window.APP_CONFIG && window.APP_CONFIG.apiBaseUrl) || "http://localhost:8000/api";
const API_ROOT = API_BASE_URL.replace(/\/?api\/?$/, "");

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [prompt, setPrompt] = useState("");
  const [editedImageUrl, setEditedImageUrl] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const onFileChange = (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setStatus("");

    if (!selectedFile) {
      setError("Please upload an image to edit.");
      return;
    }

    if (!prompt.trim()) {
      setError("Please add instructions for the edit.");
      return;
    }

    const formData = new FormData();
    formData.append("image", selectedFile);
    formData.append("prompt", prompt);

    try {
      setIsSubmitting(true);
      setStatus("Sending your image to the editor...");
      const response = await fetch(`${API_BASE_URL}/edit-image`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const message = await response.json().catch(() => ({ error: response.statusText }));
        throw new Error(message.error || "Failed to edit image.");
      }

      const data = await response.json();
      if (data.editedImageUrl) {
        setEditedImageUrl(`${API_ROOT}${data.editedImageUrl}`);
        setStatus("Edit complete! Your image is ready.");
      } else {
        throw new Error("Edited image could not be loaded.");
      }
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    React.createElement(
      "div",
      { className: "app-container" },
      React.createElement("h1", null, "Image Editor"),
      React.createElement(
        "div",
        { className: "layout" },
        React.createElement(
          "form",
          { className: "panel", onSubmit: handleSubmit },
          React.createElement("div", { className: "section-title" }, "Upload your photo"),
          React.createElement(
            "label",
            { className: "upload-area" },
            React.createElement("input", {
              type: "file",
              accept: "image/png,image/jpeg,image/jpg",
              style: { display: "none" },
              onChange: onFileChange,
            }),
            React.createElement("div", { className: "upload-icon" }, "+"),
            React.createElement(
              "div",
              { className: "upload-text" },
              React.createElement("strong", null, selectedFile ? selectedFile.name : "Drop image or choose file"),
              React.createElement(
                "span",
                null,
                selectedFile ? "Ready to edit" : "High quality images recommended"
              )
            )
          ),
          previewUrl
            ? React.createElement(
                "div",
                { className: "preview-card" },
                React.createElement("div", { className: "section-title" }, "Preview"),
                React.createElement(
                  "div",
                  { className: "preview-box" },
                  React.createElement("img", { src: previewUrl, alt: "Uploaded preview" })
                )
              )
            : null,
          React.createElement("div", { className: "section-title", style: { marginTop: "14px" } }, "Edit instructions"),
          React.createElement("textarea", {
            placeholder: "e.g. Make the sky golden hour with soft clouds",
            value: prompt,
            onChange: (event) => setPrompt(event.target.value),
          }),
          error
            ? React.createElement("div", { className: "status error" }, error)
            : status
              ? React.createElement("div", { className: "status" }, status)
              : React.createElement("div", { className: "hint" }, "Describe what to change in the image"),
          React.createElement(
            "button",
            { type: "submit", className: "submit-btn", disabled: isSubmitting },
            isSubmitting ? "Editing..." : "Generate"
          )
        ),
        React.createElement(
          "div",
          { className: "panel" },
          React.createElement("div", { className: "section-title" }, "Edited output"),
          React.createElement(
            "div",
            { className: "preview-box" },
            editedImageUrl
              ? React.createElement("img", { src: editedImageUrl, alt: "Edited result" })
              : React.createElement(
                  "div",
                  { className: "placeholder" },
                  React.createElement("p", null, "Edited images will appear here."),
                  React.createElement("p", { className: "hint" }, "Upload a photo and add your prompt to begin.")
                )
          )
        )
      )
    )
  );
}

const container = document.getElementById("root");
const root = ReactDOM.createRoot(container);
root.render(React.createElement(App));
