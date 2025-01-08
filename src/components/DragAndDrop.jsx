import { useState, useRef } from "react";

const DragAndDrop = () => {
  const [logo, setLogo] = useState(null); // Store the uploaded logo image
  const [logoSize, setLogoSize] = useState({ width: 100, height: 100 }); // Store the logo's size
  const [logoPosition, setLogoPosition] = useState({ x: 150, y: 150 }); // Store logo position
  const [finalImage, setFinalImage] = useState(null); // Store the final image after combining the T-shirt and logo
  const [showSection, setShowSection] = useState(true); // State to toggle visibility of the section
  const tshirtImageRef = useRef(null); // Reference to T-shirt image

  // Handle logo upload
  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogo(reader.result); // Set the uploaded logo as the image source
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle resizing of the logo while maintaining the aspect ratio
  const handleResize = (e) => {
    const newWidth = e.target.value;
    const aspectRatio = logoSize.width / logoSize.height;
    const newHeight = newWidth / aspectRatio; // Maintain aspect ratio
    setLogoSize({ width: newWidth, height: newHeight });
  };

  // Handle drag events
  const handleMouseDown = (e) => {
    const startX = e.clientX;
    const startY = e.clientY;

    const onMouseMove = (moveEvent) => {
      const newX = logoPosition.x + moveEvent.clientX - startX;
      const newY = logoPosition.y + moveEvent.clientY - startY;
      setLogoPosition({ x: newX, y: newY });
    };

    const onMouseUp = () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  };

  // Create the final image by combining the T-shirt and logo
  const generateFinalImage = () => {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    const tshirtImage = tshirtImageRef.current;

    if (!tshirtImage) return;

    canvas.width = tshirtImage.width;
    canvas.height = tshirtImage.height;

    // Draw the T-shirt image
    context.drawImage(tshirtImage, 0, 0, canvas.width, canvas.height);

    if (logo) {
      const logoImage = new Image();
      logoImage.src = logo;

      // If the logo is from a remote source, set crossOrigin
      if (logo.startsWith("http")) {
        logoImage.crossOrigin = "anonymous";
      }

      logoImage.onload = () => {
        context.drawImage(
          logoImage,
          logoPosition.x,
          logoPosition.y,
          logoSize.width,
          logoSize.height
        );

        // Use toBlob instead of toDataURL to avoid tainting the canvas
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const imageUrl = URL.createObjectURL(blob);
              setFinalImage(imageUrl); // Set the final image to display
            }
          },
          "image/png"
        );
      };

      // Handle error if the logo image can't be loaded
      logoImage.onerror = () => {
        console.error("Error loading logo image");
      };
    } else {
      console.error("No logo image to apply");
    }
  };

  // Handle submit action
  const handleSubmit = (e) => {
    e.preventDefault();
    generateFinalImage();
    setShowSection(false); // Hide the upload and place logo section after submit
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", padding: "20px" }}>
      <div style={{ width: "80%", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        {showSection && (
          <div style={{ width: "45%", padding: "20px", borderRadius: "10px", backgroundColor: "#f7f7f7", boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)" }}>
            <h3 style={{ marginBottom: "20px", fontSize: "1.5rem", fontWeight: "bold" }}>Upload and Place Logo on T-shirt</h3>
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              style={{
                width: "100%",
                padding: "50px",
                borderRadius: "8px",
                border: "1px solid #ccc",
                backgroundColor: "#fff",
                marginBottom: "20px",
                fontSize: "1rem",
                boxSizing: "border-box",
              }}
            />
            {logo && (
              <div style={{ marginBottom: "20px" }}>
                <label style={{ fontSize: "1rem", marginBottom: "5px", display: "block" }}>Resize Logo:</label>
                <input
                  type="range"
                  min="50"
                  max="300"
                  value={logoSize.width}
                  onChange={handleResize}
                  style={{
                    width: "100%",
                    height: "10px",
                    background: "#ddd",
                    borderRadius: "5px",
                  }}
                />
                <span>{logoSize.width}px</span>
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <button
                type="submit"
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#007bff',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  cursor: 'pointer',
                  transition: '0.3s',
                  width: '100%',
                  marginBottom: '20px',
                }}
              >
                Submit
              </button>
            </form>
          </div>
        )}

        <div style={{ width: "45%", position: "relative", borderRadius: "10px", overflow: "hidden", boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)" }}>
          <img
            ref={tshirtImageRef}
            src="https://i.ibb.co/wLbDhqq/pt.webp"
            alt="T-shirt"
            style={{ width: "100%", height: "auto", borderRadius: "10px" }}
          />
          {logo && (
            <img
              src={logo}
              alt="Logo"
              style={{
                position: "absolute",
                top: logoPosition.y,
                left: logoPosition.x,
                width: `${logoSize.width}px`,
                height: `${logoSize.height}px`,
                cursor: "move",
              }}
              onMouseDown={handleMouseDown}
            />
          )}
        </div>
      </div>

      {finalImage && (
        <div>
          <h3>Final Image Preview:</h3>
          <img src={finalImage} alt="Final Image" style={{ width: "100%", borderRadius: "10px" }} />
        </div>
      )}
    </div>
  );
};

export default DragAndDrop;
