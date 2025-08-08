import "./id-input.css";
import ErrorBox from "@/components/error/error-box";
import { ChangeEvent, FormEvent } from "react";

interface InputProps {
  label: string;
  placeholder: string;
  error: string;
  toBeRendered: boolean;
  handleSubmit: (e: FormEvent<HTMLFormElement>) => Promise<void>;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}

export default function GenericIdInput(
  { label, placeholder, error, toBeRendered, handleSubmit, value, onChange }: InputProps) {

  if (!toBeRendered) return null;

  return (
    <div className="id-input-section">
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
      {error && <ErrorBox message={error}/>}
    </div>
  );
}