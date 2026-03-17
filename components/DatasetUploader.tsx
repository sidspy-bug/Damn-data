interface Props {
  onFileSelected: (file: File) => void;
  loading?: boolean;
  uploadLabel?: string;
  parsingLabel?: string;
}

export function DatasetUploader({ onFileSelected, loading, uploadLabel, parsingLabel }: Props) {
  return (
    <label className="btn-primary inline-flex w-full cursor-pointer items-center justify-center gap-2 px-4 py-2 sm:w-auto">
      {loading ? (parsingLabel ?? "Parsing...") : (uploadLabel ?? "Upload CSV")}
      <input
        type="file"
        accept=".csv"
        className="hidden"
        disabled={loading}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFileSelected(file);
        }}
      />
    </label>
  );
}
