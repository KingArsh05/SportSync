import QRCode from "qrcode";

const baseOptions = {
  width: 200,
  margin: 1.5,
  errorCorrectionLevel: "M",
};

const normalizeData = (data) =>
  typeof data === "string" ? data : JSON.stringify(data);

// Dark mode: ARENOVA Warm Golden / Bronze palette
export const generateDarkQr = async (data, options = {}) => {
  try {
    return await QRCode.toDataURL(normalizeData(data), {
      ...baseOptions,
      ...options,
      color: {
        dark: "#E9C99B", // Golden cream QR modules
        light: "#171513", // Warm dark surface
      },
    });
  } catch (error) {
    console.error("Dark QR generation failed:", error);
    return "";
  }
};

// Light mode: Deep espresso bronze over warm paper cream
export const generateLightQr = async (data, options = {}) => {
  try {
    return await QRCode.toDataURL(normalizeData(data), {
      ...baseOptions,
      ...options,
      color: {
        dark: "#2A1808", // Deep warm charcoal/espresso
        light: "#FDFBF7", // Warm paper cream
      },
    });
  } catch (error) {
    console.error("Light QR generation failed:", error);
    return "";
  }
};

export const generateQr = async (
  data,
  { darkMode = false, ...options } = {},
) => {
  return darkMode
    ? generateDarkQr(data, options)
    : generateLightQr(data, options);
};
