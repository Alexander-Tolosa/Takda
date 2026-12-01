// Temporary body for unbuilt screens. Delete once no screen uses it.
export function Placeholder({ title, feature }: { title: string; feature: string }) {
  return (
    <main>
      <h1>{title}</h1>
      <p>Not built yet. See the {feature} section of docs/FEATURES.md.</p>
    </main>
  );
}
