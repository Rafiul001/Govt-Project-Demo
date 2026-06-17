import {
  SearchField,
  SearchFieldClearButton,
  SearchFieldGroup,
  SearchFieldInput,
  SearchFieldSearchIcon,
} from "@heroui/react";

type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

/** Debounce-free controlled search box used above list tables. */
export function SearchInput({
  value,
  onChange,
  placeholder = "Search…",
}: SearchInputProps) {
  return (
    <SearchField
      aria-label="Search"
      value={value}
      onChange={onChange}
      className="w-full max-w-sm"
    >
      <SearchFieldGroup>
        <SearchFieldSearchIcon />
        <SearchFieldInput placeholder={placeholder} />
        <SearchFieldClearButton />
      </SearchFieldGroup>
    </SearchField>
  );
}
