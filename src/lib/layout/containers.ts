/** Responsive container utilities — cinematic widths, ultrawide-safe */
export const layout = {
  /** Full bleed outer shell */
  page: "w-full min-h-screen",
  /** Standard content — scales on desktop, not tiny on ultrawide */
  content:
    "mx-auto w-full px-4 sm:px-6 lg:px-8 max-w-[min(100%,90rem)] 2xl:max-w-[min(100%,100rem)] 3xl:max-w-[min(100%,120rem)]",
  /** Wide editorial / profile body */
  wide:
    "mx-auto w-full px-4 sm:px-6 lg:px-8 max-w-[min(100%,80rem)] 2xl:max-w-[min(100%,96rem)]",
  /** Split form layouts (onboarding, edit) */
  split:
    "mx-auto w-full px-4 sm:px-6 lg:px-8 max-w-[min(100%,112rem)] 2xl:max-w-[min(100%,128rem)]",
  /** Form column in split */
  formCol: "w-full lg:w-[min(52%,42rem)] xl:w-[min(48%,44rem)] flex-shrink-0",
  /** Sticky preview column */
  previewCol:
    "w-full lg:flex-1 lg:min-w-0 lg:max-w-[min(48%,36rem)] xl:max-w-[min(44%,40rem)]",
  /** Profile hero full bleed */
  heroBleed: "w-full relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen max-w-[100vw]",
} as const;
