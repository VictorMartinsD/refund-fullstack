type Props = React.ComponentProps<"input"> & {
  legend?: string;
  rightElement?: React.ReactNode;
};

export function Input({ legend, type = "text", rightElement, ...rest }: Props) {
  return (
    <fieldset className="flex flex-1 max-h-20 text-gray-200 focus-within:text-green-100">
      {legend && (
        <legend className="uppercase text-xxs mb-2 text-inherit">
          {legend}
        </legend>
      )}

      <div className="relative w-full">
        <input
          type={type}
          className={`w-full h-12 rounded-lg border border-gray-300 ${rightElement ? "pr-12" : "px-4"} pl-4 text-sm text-gray-100 bg-transparent outline-none focus:ring-1 focus:ring-green-100 focus:border-green-100 placeholder-gray-300`}
          {...rest}
        />
        {rightElement && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            {rightElement}
          </div>
        )}
      </div>
    </fieldset>
  );
}
