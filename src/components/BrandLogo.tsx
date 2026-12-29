import Img from "@/components/Img";

export default function BrandLogo() {
  return (
    <>
      <Img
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
