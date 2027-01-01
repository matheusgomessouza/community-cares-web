"use client";

import { useEffect, useState, useRef } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ToastContainer, toast } from "react-toastify";
import { useForm, SubmitHandler, Controller } from "react-hook-form";
import { formatPhoneNumber } from "react-phone-number-input";
import { useTranslations } from "next-intl";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  Cross,
  HandHeart,
  House,
  ImagePlus,
  Loader2,
  MapPin,
  UtensilsCrossed,
  X,
  type LucideIcon,
} from "lucide-react";

import api from "@/lib/api";
import * as interfaces from "@/interfaces/index";
import { InputTelephoneIntlComponent } from "@/components/InputTelephoneIntl/InputTelephoneIntlComponent";
import { MapPickerComponent } from "@/components/MapPicker/MapPickerComponent";
import { storageService } from "@/services/StorageService";
import { Link } from "@/i18n/navigation";
import { buttonClasses } from "@/components/Site/buttonClasses";
import { hintClasses, inputClasses, labelClasses } from "@/components/Site/fieldClasses";
import { hasPendingSignOut } from "@/lib/pendingSignOut";

const TYPES: ReadonlyArray<{ value: string; icon: LucideIcon }> = [
  { value: "community-kitchen", icon: UtensilsCrossed },
  { value: "solidarity-kitchen", icon: HandHeart },
  { value: "shelter", icon: House },
  { value: "hospital", icon: Cross },
];

const NEXT_STEPS = ["sent", "review", "published"] as const;

const GUIDELINES = ["contact", "pin", "permission", "privateHomes", "photos"] as const;

const sectionTitle = "font-sans text-h4 font-bold text-fg";
const errorText = "font-sans text-small font-semibold text-status-danger";
const card = "flex flex-col gap-5 rounded-lg border border-line bg-surface-raised p-5 lg:p-7";

export function LocationPage() {
  const t = useTranslations("Location");
  const fieldError = useTranslations("Location.errors");
  const errorMessage = (message: string | undefined, values?: { max: number }) =>
    message && fieldError(message, values);
  const imageRef = useRef<HTMLImageElement>(null);
  const uploadedFileRef = useRef<File | null>(null);
  const uploadedUrlRef = useRef<string | null>(null);
  const [userData, setUserData] = useState<{
    name: string;
    avatar_url: string;
  }>({
    name: "",
    avatar_url: "",
  });
  const [hover, setHover] = useState<boolean>(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedCoords, setSelectedCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const {
    handleSubmit,
    register,
    control,
    setValue,
    clearErrors,
    reset,
    formState: { errors },
  } = useForm<interfaces.LocationInputProps>({
    resolver: zodResolver(interfaces.LocationInputSchema),
  });
  const onSubmit: SubmitHandler<interfaces.LocationInputProps> = (data) =>
    postLocation(data);
  const [isLoading, setIsLoading] = useState(false);

  const handleLocationSelect = (lat: number, lng: number) => {
    setSelectedCoords({ lat, lng });
    setValue("coords.latitude", lat);
    setValue("coords.longitude", lng);
    // setValue does not validate, so the error of a missing point stays on
    // screen after the choice until the next submit.
    clearErrors("coords");
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (
        !["image/png", "image/jpeg", "image/jpg", "image/webp"].includes(
          file.type,
        )
      ) {
        toast.error("Please upload a valid PNG, JPG or WEBP image.");
        e.target.value = "";
        return;
      }
      
      if (file.size > 10 * 1024 * 1024) {
        toast.error("Image size should be less than 10MB.");
        e.target.value = "";
        return;
      }

      setValue("image", file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setValue("image", null);
    setImagePreview(null);
  };

  async function postLocation(data: interfaces.LocationInputProps) {
    try {
      setIsLoading(true);

      let image_url: string | null = null;
      if (data.image) {
        // A retry with the same file reuses the stored URL. The API has no
        // delete for uploads, so a second upload would duplicate the object.
        if (uploadedFileRef.current === data.image) {
          image_url = uploadedUrlRef.current;
        } else {
          try {
            image_url = await storageService.uploadImage(data.image);
            uploadedFileRef.current = data.image;
            uploadedUrlRef.current = image_url;
          } catch (error) {
            toast.error("Unable to upload the image, please try again. 😓");
            console.error(
              "Unable to upload the image /uploads",
              error instanceof Error ? error.message : "unknown error",
            );
            return;
          }
        }
      }

      const response = await api.post(`/pending-locations`, {
        name: data.name,
        type: data.type,
        address: data.address,
        contact: data.telephone
          ? formatPhoneNumber(data.telephone)
          : data.telephone,
        coords: data.coords,
        ...(image_url ? { image_url } : {}),
      });
      if (response.status >= 200 && response.status < 300) {
        uploadedFileRef.current = null;
        uploadedUrlRef.current = null;
        // The form keeps its values after a success, so a second click would
        // send the same location again.
        reset();
        setImagePreview(null);
        setSelectedCoords(null);
        toast.success("Location successfully shared! Thank you for helping 🤗");
      }
    } catch (error) {
      toast.error("Unable to share location, please try again. 😓");
      // The error object carries the request body, so log the message only.
      console.error(
        "Unable to post new location /postLocation",
        error instanceof Error ? error.message : "unknown error",
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function getUserData() {
    // The cookie of a failed sign-out still passes /auth/me.
    if (hasPendingSignOut()) return;
    try {
      const { data } = await api.get("/auth/me");
      if (data) {
        return {
          name: data.name || data.login || data.displayName,
          avatar_url: data.avatar_url,
        };
      }
    } catch (error) {
      console.error("Unable to retrieve user data [getUserData]", error);
    }
  }

  useEffect(() => {
    getUserData().then((res) => {
      if (res) {
        setUserData({
          name: res.name,
          avatar_url: res.avatar_url,
        });
      }
    });

    function handleClickOutside(event: MouseEvent) {
      if (
        imageRef.current &&
        !imageRef.current.contains(event.target as Node)
      ) {
        setHover(false);
      }
    }

    document.addEventListener("click", handleClickOutside);

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  const guide = useTranslations("HowItWorks.guidelines");

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-5 pb-8 pt-6 md:px-10 lg:flex-row lg:items-start lg:gap-14 lg:px-20 lg:pb-16 lg:pt-12">
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h1 className="font-sans text-h1 font-bold text-fg lg:text-[32px] lg:leading-[38px]">
            {t("title")}
          </h1>
          <p className="max-w-[600px] font-sans text-body text-fg-secondary">{t("intro")}</p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-5"
        >
          <section aria-labelledby="location-details-title" className={card}>
            <h2 id="location-details-title" className={sectionTitle}>
              {t("sections.details")}
            </h2>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="establishment-name" className={labelClasses}>
                {t("name.label")}
              </label>
              <input
                id="establishment-name"
                type="text"
                autoComplete="on"
                aria-invalid={errors.name ? true : undefined}
                aria-describedby="establishment-name-hint"
                maxLength={interfaces.LOCATION_NAME_MAX}
                {...register("name")}
                placeholder={t("name.placeholder")}
                className={`${inputClasses} h-12 ${errors.name ? "border-status-danger" : ""}`}
              />
              <p id="establishment-name-hint" className={hintClasses}>
                {t("name.hint")}
              </p>
              {errors.name && (
                <p className={errorText}>
                  {errorMessage(errors.name.message, { max: interfaces.LOCATION_NAME_MAX })}
                </p>
              )}
            </div>

            <fieldset className="flex flex-col gap-2">
              <legend className={`${labelClasses} mb-2`}>{t("type.label")}</legend>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {TYPES.map(({ value, icon: Icon }) => (
                  <label key={value} className="relative cursor-pointer">
                    <input
                      type="radio"
                      value={value}
                      {...register("type")}
                      className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                    <span className="flex h-12 items-center justify-between gap-2 rounded-md border border-line-strong bg-surface-raised px-3.5 font-sans text-small font-medium text-fg transition-colors duration-fast peer-checked:border-action peer-checked:bg-surface-brand-tint peer-checked:font-semibold peer-checked:text-action peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-line-focus [&_.chip-check]:opacity-0 peer-checked:[&_.chip-check]:opacity-100">
                      <span className="flex items-center gap-2">
                        <Icon aria-hidden="true" size={18} strokeWidth={2} />
                        {t(`type.options.${value}`)}
                      </span>
                      <Check aria-hidden="true" size={18} strokeWidth={2.5} className="chip-check" />
                    </span>
                  </label>
                ))}
              </div>
              {errors.type && <p className={errorText}>{errorMessage(errors.type.message)}</p>}
            </fieldset>
          </section>

          <section aria-labelledby="location-address-title" className={card}>
            <h2 id="location-address-title" className={sectionTitle}>
              {t("sections.address")}
            </h2>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="establishment-address" className={labelClasses}>
                {t("address.label")}
              </label>
              <input
                id="establishment-address"
                type="text"
                autoComplete="on"
                aria-invalid={errors.address ? true : undefined}
                maxLength={interfaces.LOCATION_ADDRESS_MAX}
                {...register("address")}
                placeholder={t("address.placeholder")}
                className={`${inputClasses} h-12 ${errors.address ? "border-status-danger" : ""}`}
              />
              {errors.address && (
                <p className={errorText}>
                  {errorMessage(errors.address.message, { max: interfaces.LOCATION_ADDRESS_MAX })}
                </p>
              )}
            </div>
          </section>

          <section aria-labelledby="location-contact-title" className={card}>
            <h2 id="location-contact-title" className={sectionTitle}>
              {t("sections.contact")}
            </h2>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="establishment-telephone" className={labelClasses}>
                {t("phone.label")}
              </label>
              <Controller
                name="telephone"
                control={control}
                render={({ field }) => (
                  <InputTelephoneIntlComponent
                    {...field}
                    id="establishment-telephone"
                    describedBy="establishment-telephone-hint"
                    placeholder={t("phone.placeholder")}
                  />
                )}
              />
              <p id="establishment-telephone-hint" className={hintClasses}>
                {t("phone.hint")}
              </p>
              {errors.telephone && (
                <p className={errorText}>{errorMessage(errors.telephone.message)}</p>
              )}
            </div>
          </section>

          <section aria-labelledby="location-map-title" className={card}>
            <div className="flex flex-col gap-1">
              <h2 id="location-map-title" className={sectionTitle}>
                {t("sections.map")}
              </h2>
              <p className={hintClasses}>{t("map.hint")}</p>
            </div>
            <div className="overflow-hidden rounded-md border border-line-strong">
              <MapPickerComponent
                onLocationSelect={handleLocationSelect}
                initialLat={selectedCoords?.lat}
                initialLng={selectedCoords?.lng}
              />
            </div>
            <fieldset className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-sm bg-surface-sunken px-3.5 py-2.5">
              <legend className="sr-only">{t("sections.map")}</legend>
              <MapPin aria-hidden="true" size={16} className="hidden shrink-0 text-fg-secondary sm:block" />
              <label className="flex min-w-[110px] flex-1 items-center gap-1.5 font-sans text-small font-medium text-fg">
                {t("map.latitude")}
                <input
                  type="text"
                  readOnly
                  {...register("coords.latitude")}
                  placeholder="—"
                  className="min-w-0 flex-1 rounded-sm bg-transparent font-sans text-small text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-line-focus"
                />
              </label>
              <label className="flex min-w-[110px] flex-1 items-center gap-1.5 font-sans text-small font-medium text-fg">
                {t("map.longitude")}
                <input
                  type="text"
                  readOnly
                  {...register("coords.longitude")}
                  placeholder="—"
                  className="min-w-0 flex-1 rounded-sm bg-transparent font-sans text-small text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-line-focus"
                />
              </label>
            </fieldset>
            {/* With no point, both coordinates give the same message. */}
            {Array.from(
              new Set([
                errors.coords?.message,
                errors.coords?.latitude?.message,
                errors.coords?.longitude?.message,
              ]),
            )
              .filter((message): message is string => Boolean(message))
              .map((message) => (
                <p key={message} className={errorText}>
                  {errorMessage(message)}
                </p>
              ))}
          </section>

          <section
            aria-labelledby="location-photo-title"
            className={`${card} md:flex-row md:items-center`}
          >
            <div className="flex flex-1 flex-col gap-2">
              <h2 id="location-photo-title" className={sectionTitle}>
                {t("photo.title")}
              </h2>
              <p className="font-sans text-small text-fg-secondary">{t("photo.body")}</p>
            </div>
            {!imagePreview ? (
              <label
                htmlFor="image-upload"
                className="flex h-[120px] w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-md border border-dashed border-line-strong bg-surface-sunken transition-colors duration-fast hover:bg-neutral-200 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-line-focus md:h-[140px] md:w-[280px] md:shrink-0"
              >
                <ImagePlus aria-hidden="true" size={26} className="text-action" />
                <span className="font-sans text-small font-bold text-fg">{t("photo.add")}</span>
                <span className="font-sans text-caption text-fg-secondary">{t("photo.formats")}</span>
                <input
                  id="image-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="sr-only"
                />
              </label>
            ) : (
              <div className="relative h-[140px] w-full overflow-hidden rounded-md border border-line-strong md:w-[280px] md:shrink-0">
                <Image
                  src={imagePreview}
                  alt={t("photo.previewAlt")}
                  fill
                  sizes="(max-width: 768px) 100vw, 280px"
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  aria-label={t("photo.remove")}
                  className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full bg-surface-inverse text-fg-on-inverse focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus"
                >
                  <X aria-hidden="true" size={18} />
                </button>
              </div>
            )}
          </section>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
            <Link
              href="/"
              className="inline-flex h-12 items-center justify-center rounded-md px-5 font-sans text-[15px] font-semibold text-action hover:bg-surface-brand-tint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus"
            >
              {t("cancel")}
            </Link>
            <button
              type="submit"
              disabled={isLoading}
              className={buttonClasses("primary", "md", "h-12 px-6 text-[15px] disabled:cursor-wait disabled:opacity-70")}
            >
              {isLoading ? (
                <>
                  <Loader2 aria-hidden="true" size={18} className="animate-spin" />
                  {t("sending")}
                </>
              ) : (
                <>
                  {t("submit")}
                  <ArrowRight aria-hidden="true" size={18} />
                </>
              )}
            </button>
          </div>
          <ToastContainer />
        </form>
      </div>

      <aside className="flex flex-col gap-4 lg:w-[360px] lg:shrink-0">
        <section
          aria-labelledby="location-next-title"
          className="flex flex-col gap-3.5 rounded-lg border border-line bg-surface-raised p-6"
        >
          <h2 id="location-next-title" className="font-sans text-body font-bold text-fg">
            {t("next.title")}
          </h2>
          <ol className="flex flex-col gap-3.5">
            {NEXT_STEPS.map((key) => (
              <li key={key} className="flex gap-2.5">
                <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-500" />
                <div className="flex flex-col gap-0.5">
                  <p className="font-sans text-small font-bold text-fg">{t(`next.steps.${key}.title`)}</p>
                  <p className="font-sans text-small text-fg-secondary">{t(`next.steps.${key}.body`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section
          aria-labelledby="location-guidelines-title"
          className="flex flex-col gap-3 rounded-lg border border-line bg-surface-raised p-6"
        >
          <h2 id="location-guidelines-title" className="font-sans text-body font-bold text-fg">
            {guide("title")}
          </h2>
          <ul className="flex flex-col gap-2.5">
            {GUIDELINES.map((key) => (
              <li key={key} className="flex gap-2 font-sans text-small text-fg-secondary">
                <Check aria-hidden="true" size={16} strokeWidth={2.5} className="mt-[2.5px] shrink-0 text-action" />
                {guide(`items.${key}`)}
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </div>
  );
}
