import { z } from 'zod/v3';

export const handleFileSchema = ({
  t,
  MAX_FILE_SIZE = 5242880, // 5MB
  ACCEPTED_FILE_TYPES = [],
}: {
  t: (key: string, options?: Record<string, string | number>) => string;
  MAX_FILE_SIZE?: number;
  ACCEPTED_FILE_TYPES?: string[];
}) => {
  return z.any().superRefine((val, ctx) => {
    const isFile = typeof File !== 'undefined' && val instanceof File;
    const isString = typeof val === 'string';

    if (isFile) {
      if (val.size > MAX_FILE_SIZE) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('fileSize', { fileSize: MAX_FILE_SIZE / (1024 * 1024) }),
        });
      }

      if (ACCEPTED_FILE_TYPES.length > 0) {
        const fileType = val.type;
        console.log(fileType, 'fileType');
        if (!fileType || !ACCEPTED_FILE_TYPES.includes(fileType)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t('fileType', { types: ACCEPTED_FILE_TYPES.join(', ') }),
          });
        }
      }
    } else if (isString) {
      if (!val.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('required'),
        });
      }
    } else {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t('required'),
      });
    }
  });
};

export const commonFieldSchema = (t: (e: string) => string) =>
  z
    .string({ message: t('required') })
    .trim()
    .min(1, { message: t('required') });

export const phoneNumberSchema = (t: (e: string) => string) =>
  z
    .string()
    .trim()
    .min(1, { message: t('required') })
    .regex(/^\+?[1-9]\d{7,14}$/, { message: t('invalidPhone') });

export const localPhoneNumberSchema = (
  t: (key: string, options?: Record<string, string | number>) => string,
  invalidMessageKey = 'invalidPhone',
) => commonFieldSchema(t).regex(/^\d{10}$/, { message: t(invalidMessageKey) });

export const optionalLocalPhoneNumberSchema = (
  t: (key: string, options?: Record<string, string | number>) => string,
  invalidMessageKey = 'invalidPhone',
) => localPhoneNumberSchema(t, invalidMessageKey).optional().or(z.literal(''));

export const dateFieldSchema = (
  t: (key: string, options?: Record<string, string | number>) => string,
  messageKey = 'requiredDate',
) =>
  commonFieldSchema(t).refine((value) => !Number.isNaN(new Date(value).getTime()), {
    message: t(messageKey),
  });

export const positiveAmountFieldSchema = (
  t: (key: string, options?: Record<string, string | number>) => string,
  messageKey = 'invalidAmount',
) =>
  z.coerce
    .number({
      invalid_type_error: t(messageKey),
    })
    .min(0.01, {
      message: t(messageKey),
    });

export const optionalTextFieldSchema = (
  t: (key: string, options?: Record<string, string | number>) => string,
  {
    maxLength,
    maxMessageKey,
  }: {
    maxLength?: number;
    maxMessageKey?: string;
  } = {},
) => {
  let schema = z.string().trim();

  if (typeof maxLength === 'number') {
    schema = schema.max(maxLength, {
      message: t(maxMessageKey ?? 'required', { max: maxLength }),
    });
  }

  return schema.optional().or(z.literal(''));
};

export const emailSchema = (t: (e: string) => string) =>
  z
    .string()
    .trim()
    .min(1, { message: t('required') })
    .email({ message: t('invalidEmail') });

export const postalCodeSchema = (t: (e: string) => string) =>
  z
    .string()
    .trim()
    .min(1, { message: t('required') })
    .regex(/^[A-Za-z0-9-\s]{3,10}$/, { message: t('invalidPostalCode') });

// export const passwordSchema = (t: (e: string) => string) =>
//     z
//         .string()
//         .min(1, { message: t("required") })
//         .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/, {
//             message: t("passwordRule")
//         });
export const passwordSchema = (
  t: (key: string, options?: Record<string, string | number>) => string,
) =>
  z
    .string()
    .min(1, { message: t('required') })
    .min(8, { message: t('minPassword', { min: '8' }) });

export const mustPositiveNumber = (
  t: (key: string, options?: Record<string, string | number>) => string,
  minNumber = 0,
  maxNumber = Infinity,
) =>
  z
    .string({ message: t('required') })
    .min(1, { message: t('required') })
    .transform((value) => Number(value))
    .pipe(
      z
        .number()
        .gte?.(minNumber, {
          message: t('mustBePositive'),
        })
        .lte(maxNumber, {
          message: t('mustBeLessEqual', { max: maxNumber }),
        }),
    )
    .transform((value) => value.toString());

export const urlSchema = (t: (e: string) => string) =>
  z
    .string()
    .trim()
    .min(1, { message: t('required') })
    .url({ message: t('invalidUrl') });
