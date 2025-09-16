import "./id-input.css";
import { ChangeEvent, FormEvent } from "react";

interface InputProps {
  label: string;
  placeholder: string;
  handleSubmit?: (e: FormEvent<HTMLFormElement>) => Promise<void>;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  showButton?: boolean;
  children?: React.ReactNode;
}

// Reusable component that can be used for any kind of id input, eq user or game
export default function GenericInput(
  { label, placeholder, handleSubmit, value, onChange, disabled, showButton, children }: InputProps) {

  const handleEmptySubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div className={`section extra-space round-border ${disabled ? ' disabled' : ''}`}>
      <form className="id-input-form" onSubmit={handleSubmit ? handleSubmit : handleEmptySubmit} autoComplete="off">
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
            disabled={disabled}
          />
          {showButton &&
              <button className="id-input__button round-border" type="submit" disabled={disabled}>
                  Submit!
              </button>
          }
        </div>
      </form>
      {children}
    </div>
  );
}