type QuoteScreenProps = {
  isSpaceHolding: boolean;
};


export default function QuoteScreen({
  isSpaceHolding
}: QuoteScreenProps){
  return (
    <>
      <h1 className="quote">Veni, Vidi, Vici.</h1>
      <p>I came. I saw. I conquered.</p>
      <p className={`skip-hint ${isSpaceHolding ? "holding" : ""}`}>
        Hold SPACE to skip
      </p>
    </>
  );
}
