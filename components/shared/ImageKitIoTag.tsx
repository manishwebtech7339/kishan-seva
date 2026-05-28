import { Image, type IKImageProps } from "@imagekit/next";

function getImageKitUrlEndpoint() {

  const imageKitId = process.env.NEXT_PUBLIC_IMAGEKIT_ID?.trim();

  return imageKitId ? `https://ik.imagekit.io/${imageKitId}` : "";
}

export default function ImageKitIoTag({ alt, ...props }: IKImageProps) {
  return (
    <Image
      {...props}
      alt={alt}
      urlEndpoint={props.urlEndpoint ?? getImageKitUrlEndpoint()}
    />
  );
}
