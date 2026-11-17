"use client";

import { Camera, CameraOff, ScanBarcode } from "lucide-react";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";

import {
  CustomFoodForm,
  type CustomFoodInitial,
} from "@/components/food-log/custom-food-form";
import { TextField } from "@/components/forms/text-field";
import { Button } from "@/components/ui/button";
import { lookupBarcode } from "@/lib/actions/food-log";
import { notifyError } from "@/lib/notify";
import { isValidBarcode, normalizeBarcode } from "@/lib/rules/barcode";
import { barcodeSchema, type DiaryMeal } from "@/lib/schemas/food-log";

// BarcodeDetector finns i Chrome på Android men inte i alla webbläsare (t.ex.
// inte i Safari på iPhone). Där skriver man in siffrorna under streckkoden.
// TypeScript har ingen typ för den än.
type DetectedBarcode = { rawValue: string };
type BarcodeDetectorInstance = {
  detect: (source: HTMLVideoElement) => Promise<DetectedBarcode[]>;
};
type BarcodeDetectorClass = new (options?: {
  formats?: string[];
}) => BarcodeDetectorInstance;

const FORMATS = ["ean_13", "ean_8", "upc_a", "upc_e"];
/** Hur ofta en bild från kameran läses. */
const SCAN_INTERVAL_MS = 250;

/** Om kameran kan läsa streckkoder här. Null på servern – där vet vi inte. */
function canScan(): boolean {
  return (
    getBarcodeDetector() !== null &&
    Boolean(navigator.mediaDevices?.getUserMedia)
  );
}

/** Stödet ändras aldrig medan sidan är öppen – inget att prenumerera på. */
const noSubscription = () => () => {};

function getBarcodeDetector(): BarcodeDetectorClass | null {
  if (typeof window === "undefined" || !("BarcodeDetector" in window)) {
    return null;
  }
  return (window as unknown as { BarcodeDetector: BarcodeDetectorClass })
    .BarcodeDetector;
}

type Lookup =
  | { status: "idle" }
  | {
      status: "found";
      barcode: string;
      initial: CustomFoodInitial;
      brand: string | null;
    }
  | { status: "notFound"; barcode: string };

type BarcodeScannerProps = {
  date: string;
  today: string;
  meal: DiaryMeal;
};

/** Ett felmeddelande för kameran som användaren kan göra något åt. */
function cameraErrorMessage(error: unknown): string {
  if (!window.isSecureContext) {
    return "Kameran fungerar bara när sidan öppnas med https. Skriv in streckkoden i stället.";
  }
  if (error instanceof DOMException && error.name === "NotAllowedError") {
    return "Appen får inte använda kameran. Tillåt kameran för sidan i webbläsarens inställningar, eller skriv in streckkoden.";
  }
  if (error instanceof DOMException && error.name === "NotFoundError") {
    return "Hittar ingen kamera. Skriv in streckkoden i stället.";
  }
  return "Kameran gick inte att starta. Skriv in streckkoden i stället.";
}

/**
 * Skanna streckkoden med kameran eller skriv in den. Varan slås upp i Open
 * Food Facts (från servern), och värdena visas i ett formulär där de går att
 * rätta innan man loggar. Bilden från kameran lämnar aldrig telefonen – bara
 * siffrorna skickas.
 */
export function BarcodeScanner({ date, today, meal }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const supported = useSyncExternalStore(noSubscription, canScan, () => null);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | undefined>();
  const [lookup, setLookup] = useState<Lookup>({ status: "idle" });
  const [pending, startTransition] = useTransition();

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setScanning(false);
  }

  // Stäng kameran när man lämnar sidan.
  useEffect(
    () => () => streamRef.current?.getTracks().forEach((track) => track.stop()),
    [],
  );

  /** En streckkod från kameran: stäng kameran och slå upp varan. */
  const onDetected = useEffectEvent((barcode: string) => {
    stopCamera();
    setCode(barcode);
    find(barcode);
  });

  // Läs bilder från kameran tills en giltig streckkod hittas.
  useEffect(() => {
    const Detector = getBarcodeDetector();
    if (!scanning || !Detector) {
      return;
    }
    const detector = new Detector({ formats: FORMATS });
    let busy = false;
    const timer = setInterval(async () => {
      const video = videoRef.current;
      if (busy || !video || video.readyState < 2) {
        return;
      }
      busy = true;
      try {
        const found = (await detector.detect(video))
          .map((barcode) => normalizeBarcode(barcode.rawValue))
          .find(isValidBarcode);
        if (found) {
          onDetected(found);
        }
      } catch {
        // En bild som inte gick att läsa – försök med nästa.
      } finally {
        busy = false;
      }
    }, SCAN_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [scanning]);

  async function startCamera() {
    setCameraError(null);
    setLookup({ status: "idle" });
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setScanning(true);
    } catch (error) {
      stopCamera();
      setCameraError(cameraErrorMessage(error));
    }
  }

  function find(barcode: string) {
    startTransition(async () => {
      const result = await lookupBarcode({ barcode });
      if (!result.ok) {
        notifyError(result.error);
        return;
      }
      const { product } = result.data;
      setLookup(
        product
          ? {
              status: "found",
              barcode: product.barcode,
              brand: product.brand,
              initial: {
                name: product.name,
                kcal: product.kcal,
                protein: product.protein,
                carbs: product.carbs,
                fat: product.fat,
              },
            }
          : { status: "notFound", barcode },
      );
    });
  }

  function handleManual(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = barcodeSchema.safeParse(code);
    if (!parsed.success) {
      setCodeError(parsed.error.issues[0].message);
      return;
    }
    setCodeError(undefined);
    find(parsed.data);
  }

  return (
    <div className="flex flex-col gap-6">
      {supported && (
        <section className="flex flex-col gap-3">
          {/* Videon finns alltid i DOM:en, så att kameran har något att visa i. */}
          <div
            className={
              scanning
                ? "relative overflow-hidden rounded-2xl bg-black"
                : "hidden"
            }
          >
            <video
              ref={videoRef}
              muted
              playsInline
              aria-label="Kamerans bild"
              className="aspect-[4/3] w-full object-cover"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-8 top-1/2 h-24 -translate-y-1/2 rounded-lg border-2 border-white/80"
            />
          </div>
          {scanning ? (
            <>
              <p role="status" className="text-sm text-muted-foreground">
                Håll streckkoden inom rutan.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={stopCamera}
                className="h-11 gap-2 text-sm"
              >
                <CameraOff aria-hidden className="size-4" />
                Stäng kameran
              </Button>
            </>
          ) : (
            <Button
              type="button"
              onClick={startCamera}
              disabled={pending}
              className="h-11 gap-2 text-sm hover:bg-primary-hover"
            >
              <Camera aria-hidden className="size-4" />
              Skanna med kameran
            </Button>
          )}
          {cameraError && (
            <p role="alert" className="text-sm text-destructive">
              {cameraError}
            </p>
          )}
        </section>
      )}

      {supported === false && (
        <p className="text-sm text-muted-foreground">
          Den här webbläsaren kan inte läsa streckkoder med kameran. Skriv in
          siffrorna under streckkoden i stället.
        </p>
      )}

      <form onSubmit={handleManual} noValidate className="flex flex-col gap-3">
        <TextField
          name="barcode"
          label="Streckkod"
          inputMode="numeric"
          autoComplete="off"
          placeholder="t.ex. 7310865004703"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          error={codeError}
        />
        <Button
          type="submit"
          variant="outline"
          disabled={pending}
          aria-busy={pending || undefined}
          className="h-11 gap-2 text-sm"
        >
          <ScanBarcode aria-hidden className="size-4" />
          {pending ? "Söker …" : "Sök på streckkoden"}
        </Button>
      </form>

      {lookup.status === "found" && (
        <section className="flex flex-col gap-3 rounded-2xl bg-card p-4 text-card-foreground shadow-md sm:p-5">
          <h2 className="font-heading text-lg font-semibold">
            {lookup.initial.name}
            {lookup.brand && (
              <span className="block text-sm font-normal text-muted-foreground">
                {lookup.brand}
              </span>
            )}
          </h2>
          <p className="text-sm text-muted-foreground">
            Värdena kommer från Open Food Facts och kan saknas eller vara fel.
            Jämför med förpackningen och rätta dem innan du loggar.
          </p>
          <CustomFoodForm
            key={lookup.barcode}
            date={date}
            today={today}
            meal={meal}
            barcode={lookup.barcode}
            initial={lookup.initial}
          />
        </section>
      )}

      {lookup.status === "notFound" && (
        <section className="flex flex-col gap-3 rounded-2xl bg-card p-4 text-card-foreground shadow-md sm:p-5">
          <h2 className="font-heading text-lg font-semibold">
            Varan hittades inte
          </h2>
          <p className="text-sm text-muted-foreground">
            Open Food Facts har ingen vara med streckkoden {lookup.barcode}.
            Skriv in värdena från förpackningen, eller sök bland livsmedlen.
          </p>
          <CustomFoodForm
            key={lookup.barcode}
            date={date}
            today={today}
            meal={meal}
            barcode={lookup.barcode}
            initial={{
              name: "",
              kcal: null,
              protein: null,
              carbs: null,
              fat: null,
            }}
          />
        </section>
      )}
    </div>
  );
}
