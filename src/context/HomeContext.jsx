import { createContext, useContext, useEffect, useState } from "react";
import { fetchHomepageData } from "../services/homepageService";

const HomeContext = createContext();

export function HomeProvider({ children }) {
  const [data, setData] = useState({
    hero: null,
    featured: [],
    bestSellers: [],
    newArrivals: [],
    banner: null,
    categories: [],
    testimonials: [],
    features: [],
    spotlightDeals: [],
    orbitProducts: [],
    loading: true
  });

  useEffect(() => {
    let isMounted = true;
    fetchHomepageData().then((res) => {
      if (isMounted && res) {
        setData({ ...res, loading: false });
      } else if (isMounted) {
        setData(prev => ({ ...prev, loading: false }));
      }
    });
    return () => { isMounted = false; };
  }, []);

  return <HomeContext.Provider value={data}>{children}</HomeContext.Provider>;
}

export function useHomeData() {
  return useContext(HomeContext);
}
