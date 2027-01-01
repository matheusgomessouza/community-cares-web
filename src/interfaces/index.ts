import { z, ZodType } from "zod";
export interface LocationInputProps {
  name: string;
  type: string;
  address: string;
  telephone: string;
  coords: {
    latitude: number | string;
    longitude: number | string;
  };
  image?: File | null;
}

export interface GoogleTokenAuthProps {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope: string;
  authuser: string;
  prompt: string;
}

export interface GoogleCodeAuthProps {
  authuser: string;
  code: string;
  prompt: string;
  scope: string;
}

export interface GooglePeopleAPIProps {
  resourceName: string;
  etag: string;
  names: [
    {
      metadata: {
        primary: boolean;
        source: {
          type: string;
          id: string;
        };
        sourcePrimary: boolean;
      };
      displayName: string;
      familyName: string;
      givenName: string;
      displayNameLastFirst: string;
      unstructuredName: string;
    },
  ];
  photos: [
    {
      metadata: {
        primary: boolean;
        source: {
          type: string;
          id: string;
        };
      };
      url: string;
    },
  ];
}

export interface GoogleAccessTokenProps {
  access_token: string;
  refresh_token: string;
  scope: string;
  token_type: string;
  id_token: string;
  expiry_date: number;
}

// The same limits as POST /pending-locations on the server. The inputs stop
// the typing at these lengths, so the server never answers 400 for a text the
// form accepted.
export const LOCATION_NAME_MAX = 200;
export const LOCATION_ADDRESS_MAX = 500;

// The readonly inputs give "" before the user marks a point, and
// z.coerce.number("") is 0. An empty value counts as no point, so the form
// never sends (0, 0) by mistake.
const coordinate = (invalidType: string, range: string, limit: number) =>
  z.preprocess(
    (value) =>
      typeof value === "string"
        ? value.trim() === ""
          ? undefined
          : Number(value)
        : value,
    z
      .number({ required_error: "coords", invalid_type_error: invalidType })
      .min(-limit, { message: range })
      .max(limit, { message: range }),
  );

// Each message is a key of Location.errors in messages/*.json. The form shows
// the text of the page locale. A field with no value (the phone input and the
// map start as undefined) needs a required_error, or zod writes its own text.
export const LocationInputSchema: ZodType<
  LocationInputProps,
  z.ZodTypeDef,
  unknown
> = z
  .object({
    name: z
      .string({ required_error: "required" })
      .min(1, { message: "required" })
      .max(LOCATION_NAME_MAX, { message: "tooLong" }),
    // A radio group with no choice gives null, not "", so the type error
    // carries the same message as the empty value.
    type: z
      .string({
        required_error: "type",
        invalid_type_error: "type",
      })
      .min(6, {
        message: "type",
      }),
    address: z
      .string({ required_error: "required" })
      .min(1, { message: "required" })
      .max(LOCATION_ADDRESS_MAX, { message: "tooLong" }),
    telephone: z
      .string({ required_error: "required" })
      .min(1, { message: "required" }),
    coords: z.object(
      {
        latitude: coordinate("latitudeNumber", "latitudeRange", 90),
        longitude: coordinate("longitudeNumber", "longitudeRange", 180),
      },
      { required_error: "coords" },
    ),
    image: z.instanceof(File).optional().nullable(),
  })
  .required();

export interface InputTelephoneIntlProps {
  onChange: (value: string | undefined) => void;
  onBlur: () => void;
  value: string;
  name: string;
  disabled?: boolean;
  id?: string;
  describedBy?: string;
  placeholder?: string;
}
