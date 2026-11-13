import type { TrainingForm } from "@/lib/schemas/training";

/**
 * En bild per träningsform: startsidans kort och programmets överdel på
 * /traning. `position` håller ansiktet i bild när bilden beskärs.
 */
export const TRAINING_FORM_IMAGES: Record<
  TrainingForm,
  { src: string; position: string }
> = {
  "styrka-puls": { src: "/site/styrka-o-puls-1000.jpg", position: "55% 30%" },
  "muskler-former": {
    src: "/site/styrka-former-1000.jpg",
    position: "35% 35%",
  },
  "muskler-kondition": {
    src: "/site/muskler-kondition-1000.jpg",
    position: "65% 25%",
  },
};
