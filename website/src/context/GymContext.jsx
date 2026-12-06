import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import api from "../services/api";

const GymContext = createContext(null);

const defaultGym = {
  name: "Optimum Health Gym",
  email: "optimumhealth143@gmail.com",
  phone: "9584098143",
  address: "3 Vishnupuri Colony, AB Road, Bhawarkua, Indore",
  logo: "/optimum-logo.png",
  primaryColor: "#a3e635",
};

export function GymProvider({ children }) {
  const [gym, setGym] = useState(defaultGym);
  const [loading, setLoading] = useState(true);

  const refreshGym = useCallback(async (signal) => {
    try {
      const response = await api.get("/public/gym", {
        withCredentials: false,
        signal,
      });

      if (signal?.aborted) return;

      setGym((prev) => ({
        ...prev,
        ...response.data.data,
      }));

    } catch (error) {
      if (!signal?.aborted) {
        console.error("Unable to load gym details:", error);
      }

    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(() => {
      refreshGym(controller.signal);
    }, 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [refreshGym]);

  useEffect(() => {
    document.title = gym.name;
  }, [gym.name]);

  return (
    <GymContext.Provider
      value={{ gym, loading, refreshGym }}
    >
      {children}
    </GymContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useGym() {
  const context = useContext(GymContext);

  if (!context) {
    throw new Error("useGym must be used inside GymProvider");
  }

  return context;
}