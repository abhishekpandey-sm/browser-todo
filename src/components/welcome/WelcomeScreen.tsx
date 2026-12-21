type WelcomeScreenProps = {
  greeting: string;
  name: string;
};

export default function WelcomeScreen({
  greeting,
  name,
}: WelcomeScreenProps) {
  return (
    <>
      <h1>{greeting}</h1>
      <p>{name}</p>
    </>
  );
}
