import { generateReactHelpers } from "@uploadthing/react";

import type { UploadRouter } from "@/lib/uploadthing";

// Klientens hook för uppladdning. Bara typen importeras från FileRoutern –
// ingen serverkod hamnar i webbläsaren.
export const { useUploadThing } = generateReactHelpers<UploadRouter>();
