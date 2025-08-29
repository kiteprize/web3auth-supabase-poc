import { useState, useEffect } from "react";

interface GeolocationData {
  country: string;
  countryCode: string;
  isKorea: boolean;
}

export const useGeolocation = () => {
  const [geolocation, setGeolocation] = useState<GeolocationData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchGeolocation = async () => {
      try {
        setIsLoading(true);

        // 클라이언트 사이드에서만 실행되도록 확인
        if (typeof window === "undefined") {
          // 서버사이드에서는 기본값으로 설정
          setGeolocation({
            country: "Unknown",
            countryCode: "XX",
            isKorea: false,
          });
          setIsLoading(false);
          return;
        }

        // 환경 변수로 강제 지역 설정 (테스트용)
        const forceCountry = process.env.NEXT_PUBLIC_FORCE_COUNTRY;
        if (forceCountry) {
          setGeolocation({
            country: forceCountry === "KR" ? "South Korea" : "Other",
            countryCode: forceCountry,
            isKorea: forceCountry === "KR",
          });
          setIsLoading(false);
          return;
        }

        // 개발 환경에서는 한국으로 가정 (localhost 때문에 IP 기반 확인이 어려움)
        if (process.env.NODE_ENV === "development") {
          setGeolocation({
            country: "South Korea",
            countryCode: "KR",
            isKorea: true,
          });
          setIsLoading(false);
          return;
        }

        // 여러 IP 지역 확인 서비스 사용 (무료 API)
        let response;

        try {
          // 첫 번째 시도: ipapi.co
          response = await fetch("https://ipapi.co/json/", {
            method: "GET",
            headers: {
              Accept: "application/json",
            },
          });

          if (!response.ok) throw new Error("ipapi.co failed");

          const data = await response.json();

          if (data.error) throw new Error(data.reason || "ipapi.co error");

          setGeolocation({
            country: data.country_name || "Unknown",
            countryCode: data.country_code || "XX",
            isKorea: data.country_code === "KR",
          });
        } catch (error) {
          console.warn(
            "Primary geolocation service failed, trying backup:",
            error
          );

          try {
            // 두 번째 시도: ipinfo.io (HTTPS)
            response = await fetch("https://ipinfo.io/json", {
              method: "GET",
              headers: {
                Accept: "application/json",
              },
            });

            if (!response.ok) throw new Error("ipinfo.io failed");

            const data = await response.json();

            if (data.bogon) throw new Error("Private IP detected");

            setGeolocation({
              country: data.country || "Unknown",
              countryCode: data.country || "XX",
              isKorea: data.country === "KR",
            });
          } catch (backupError) {
            console.warn("Backup geolocation service failed:", backupError);

            // 폴백: 기본값으로 한국이 아닌 것으로 설정
            setGeolocation({
              country: "Unknown",
              countryCode: "XX",
              isKorea: false,
            });

            setError(
              "지역 확인 서비스에 연결할 수 없습니다. 기본 설정을 사용합니다."
            );
          }
        }
      } catch (error) {
        console.error("Geolocation fetch error:", error);
        setError(
          error instanceof Error
            ? error.message
            : "알 수 없는 오류가 발생했습니다."
        );

        // 오류 시 기본값
        setGeolocation({
          country: "Unknown",
          countryCode: "XX",
          isKorea: false,
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchGeolocation();
  }, []);

  console.log("geolocation", geolocation);

  return { geolocation, isLoading, error };
};
