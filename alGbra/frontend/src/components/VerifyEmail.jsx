import React, { useState, useEffect, useRef } from "react";
import { Mail } from "lucide-react";
import "../styles/account.css";

export function VerifyEmail({ isOpen, email, onClose, onVerify, onResend, onChangeEmail }) {
    const [code, setCode] = useState(["", "", "", "", "", ""]);
    const [timer, setTimer] = useState(60);
    const [canResend, setCanResend] = useState(false);
    const inputRefs = useRef([]);

    useEffect(() => {
        let interval = null;
        if (isOpen && timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        } else if (timer === 0) {
            setCanResend(true);
        }
        return () => clearInterval(interval);
    }, [isOpen, timer]);

    useEffect(() => {
        if (isOpen) {
            setCode(["", "", "", "", "", ""]);
            setTimer(60);
            setCanResend(false);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleChange = (value, index) => {
        if (isNaN(value)) return;

        const newCode = [...code];
        newCode[index] = value;
        setCode(newCode);

        if (value && index < 5) {
            inputRefs.current[index + 1].focus();
        }
    };

    const handleKeyDown = (e, index) => {
        if (e.key === "Backspace" && !code[index] && index > 0) {
            inputRefs.current[index - 1].focus();
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const finalCode = code.join("");
        if (finalCode.length < 6) {
            alert("Por favor, preencha todos os 6 dígitos.");
            return;
        }
        if (onVerify) {
            onVerify(finalCode);
        }
    };

    const handleResendClick = () => {
        if (!canResend) return;
        setTimer(60);
        setCanResend(false);
        if (onResend) {
            onResend();
        }
    };

    return (
        <div className="modal-overlay fade-in">
            <div className="modal-content verify-modal-card">

                <div className="modal-header-icon verify-icon-wrapper">
                    <Mail size={38} className="verify-mail-icon" />
                </div>

                <h2 className="modal-title">Verifique seu e-mail</h2>
                <p className="modal-description">
                    Enviamos um código de 6 dígitos para <strong>{email || "seu e-mail"}</strong>. Insira-o abaixo para continuar.
                </p>

                <form onSubmit={handleSubmit} className="verify-form">
                    <div className="verify-inputs-container">
                        {code.map((digit, idx) => (
                            <input
                                key={idx}
                                ref={(el) => (inputRefs.current[idx] = el)}
                                type="text"
                                maxLength="1"
                                value={digit}
                                onChange={(e) => handleChange(e.target.value, idx)}
                                onKeyDown={(e) => handleKeyDown(e, idx)}
                                className="verify-digit-input"
                            />
                        ))}
                    </div>

                    <button type="submit" className="btn-account verify-submit-btn">
                        Confirmar Código
                    </button>
                </form>

                <button
                    type="button"
                    onClick={handleResendClick}
                    disabled={!canResend}
                    className={`btn-profile-outline verify-resend-btn ${!canResend ? "disabled" : ""}`}
                >
                    {canResend ? "Reenviar código" : `Reenviar código em ${timer}s`}
                </button>

                <button
                    type="button"
                    onClick={onChangeEmail}
                    className="verify-change-email-btn"
                >
                    Este e-mail não é seu? Voltar
                </button>

            </div>
        </div>
    );
}