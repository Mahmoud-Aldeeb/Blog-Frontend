import type {
  GoogleButtonOptions,
  GoogleCredentialResponse,
  GoogleIdConfiguration,
} from "../types/google";

let googleSDKLoaded = false;
let googleSDKLoading = false;

interface EnvironmentConfig {
  clientId: string | undefined;
}

const googleConfig: Record<"development" | "production", EnvironmentConfig> = {
  development: {
    clientId: process.env.REACT_APP_GOOGLE_CLIENT_ID,
  },
  production: {
    clientId: process.env.REACT_APP_GOOGLE_CLIENT_ID_PROD,
  },
};

const getConfig = (): EnvironmentConfig => {
  const env =
    process.env.NODE_ENV === "production" ? "production" : "development";
  return googleConfig[env] || googleConfig.development;
};

export const loadGoogleSDK = (): Promise<void> => {
  return new Promise<void>((resolve, reject) => {
    if (googleSDKLoaded) {
      resolve();
      return;
    }

    if (googleSDKLoading) {
      setTimeout(() => resolve(loadGoogleSDK()), 100);
      return;
    }

    googleSDKLoading = true;

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;

    script.onload = () => {
      googleSDKLoaded = true;
      googleSDKLoading = false;
      resolve();
    };

    script.onerror = (error: Event | string) => {
      googleSDKLoading = false;
      reject(error);
    };

    document.body.appendChild(script);
  });
};

export const initializeGoogleSignIn = (
  callback: (response: GoogleCredentialResponse) => void
): boolean => {
  if (!window.google?.accounts?.id) {
    console.error("Google SDK not loaded");
    return false;
  }

  const config = getConfig();

  if (!config.clientId) {
    console.error("Google Client ID not found");
    return false;
  }

  try {
    const configuration: GoogleIdConfiguration = {
      client_id: config.clientId,
      callback,
      auto_select: false,
      cancel_on_tap_outside: true,
      context: "signin",
      ux_mode: "popup",
      locale: "en",
    };
    window.google.accounts.id.initialize(configuration);

    return true;
  } catch (error) {
    console.error("Error initializing Google:", error);
    return false;
  }
};

export const renderGoogleButton = (
  elementId: string,
  options: GoogleButtonOptions = {}
): boolean => {
  if (!window.google?.accounts?.id) {
    console.error("Google SDK not loaded");
    return false;
  }

  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Element #${elementId} not found`);
    return false;
  }

  element.innerHTML = "";

  try {
    const defaultOptions: GoogleButtonOptions = {
      type: "standard",
      theme: "outline",
      size: "large",
      text: "continue_with",
      shape: "rectangular",
      width: "100%", // Changed from 300 to 100%
      locale: "en", // Use English
    };

    window.google.accounts.id.renderButton(element, {
      ...defaultOptions,
      ...options,
    });

    // Add custom CSS class to Google's iframe
    setTimeout(() => {
      const iframe = element.querySelector("iframe");
      if (iframe) {
        iframe.style.borderRadius = "15px";
        iframe.style.overflow = "hidden";
      }
    }, 100);

    return true;
  } catch (error) {
    console.error("Error rendering button:", error);
    return false;
  }
};

export const getGoogleClientId = (): string | undefined =>
  getConfig().clientId;

export default getConfig;
