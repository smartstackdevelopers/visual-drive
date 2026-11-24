import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  useEffect(() => {
    try {
      const params = new URLSearchParams(search);
      const aff = params.get("aff");
      if (aff && aff.trim()) {
        localStorage.setItem("vd_affiliate_code", aff.trim().toUpperCase());
      }
    } catch {}
  }, [search]);
  return null;
};

export default ScrollToTop;
