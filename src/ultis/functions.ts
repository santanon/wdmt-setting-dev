export const translate = (
  lan: "th" | "en" | "cn",
  th: string,
  en: string,
  cn: string
) => {
  switch (lan) {
    case "th":
      return th;
    case "en":
      return en;
    case "en":
      return cn;
    default:
      return "";
  }
};
