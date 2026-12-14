import Image from "next/image";

export default function BrandLogo() {
  return (
    <>
      <Image
        className="brand-orig-mark"
        src="/brand/original/mark.png"
        alt=""
        width={30}
        height={28}
        sizes="30px"
        priority
      />
      <span className="wordmark">
        <span className="wordmark__text">SOLVOLAB</span>
      </span>
    </>
  );
}
