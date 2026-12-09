export default function PageHeader() {
  return (
    <div>
      <h1 className="text-4xl font-bold text-primary font-heading">
        Try Prompt History
      </h1>
      <p className="text-secondary mt-2 font-body">
        Track which admin tested which prompt, with what input, model, and output
      </p>
    </div>
  );
}
