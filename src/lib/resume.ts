import { portfolioConfig } from "@/config/portfolio";

/** True when the resume PDF is actually deployed */
export async function resumeExists(): Promise<boolean> {
  try {
    return (await fetch(portfolioConfig.resumeUrl, { method: "HEAD" })).ok;
  } catch {
    return false;
  }
}

/** Downloads the resume. Resolves to false if the file isn't available. */
export async function downloadResume(): Promise<boolean> {
  if (!(await resumeExists())) return false;
  const a = document.createElement("a");
  a.href = portfolioConfig.resumeUrl;
  a.download = `${portfolioConfig.name.replace(/\s+/g, "_")}_Resume.pdf`;
  a.click();
  return true;
}
