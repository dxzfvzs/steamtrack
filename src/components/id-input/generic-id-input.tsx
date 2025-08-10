import "./id-input.css";
import { ChangeEvent, FormEvent } from "react";

interface InputProps {
  label: string;
  placeholder: string;
  handleSubmit: (e: FormEvent<HTMLFormElement>) => Promise<void>;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}

// Reusable component that can be used for any kind of id input, eq user or game
export default function GenericIdInput(
  { label, placeholder, handleSubmit, value, onChange }: InputProps) {

  return (
    <div className="section round-border">
      <form className="id-input-form" onSubmit={handleSubmit}>
        <label className="id-input__label" htmlFor="id-input">{label}</label>
        <div className="id-input__container flex-gap">
          <input
            id="id-input"
            name="id"
            className="id-input__input round-border"
            type="text"
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required
          />
          <button className="id-input__button round-border" type="submit">
            Submit!
          </button>
        </div>
      </form>
    </div>
  );
}