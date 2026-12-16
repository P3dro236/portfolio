import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DEMO_PROMPT } from '../simulation/workspaceData';
import { FloatingPromptBox } from './FloatingPromptBox';

describe('FloatingPromptBox', () => {
  it('renders pre-filled editable composer with transparent local simulation badge and calls onSend only when clicked', () => {
    const onSend = vi.fn();
    render(<FloatingPromptBox phase="prompt_ready" onSend={onSend} />);

    const textarea = screen.getByLabelText('Prompt de demonstração da plataforma') as HTMLTextAreaElement;
    expect(textarea.value).toBe(DEMO_PROMPT);
    expect(textarea).not.toHaveAttribute('readonly');
    expect(screen.getByText('Simulação Local')).toBeInTheDocument();
    expect(screen.getByText(/Roteiro demonstrativo/i)).toBeInTheDocument();
    expect(screen.queryByText('Gemini Neon')).not.toBeInTheDocument();
    expect(screen.queryByText('Ferramentas')).not.toBeInTheDocument();
    expect(onSend).not.toHaveBeenCalled();

    fireEvent.change(textarea, { target: { value: 'Prompt editado pelo visitante' } });
    expect(textarea.value).toBe('Prompt editado pelo visitante');

    fireEvent.click(screen.getByTestId('prompt-send-button'));
    expect(onSend).toHaveBeenCalledTimes(1);
    expect(onSend).toHaveBeenCalledWith('Prompt editado pelo visitante');
  });

  it('disables send button while sending and hides composer after prompt_sent', () => {
    const onSend = vi.fn();
    const { rerender } = render(<FloatingPromptBox phase="prompt_sending" onSend={onSend} />);

    expect(screen.getByTestId('prompt-send-button')).toBeDisabled();

    rerender(<FloatingPromptBox phase="prompt_sent" onSend={onSend} />);
    expect(screen.queryByTestId('floating-prompt-box')).not.toBeInTheDocument();
  });

  it('submits on Ctrl+Enter when ready and ignores plain Enter so multiline editing works', () => {
    const onSend = vi.fn();
    const { rerender } = render(<FloatingPromptBox phase="prompt_ready" onSend={onSend} />);

    const textarea = screen.getByLabelText('Prompt de demonstração da plataforma');
    fireEvent.keyDown(textarea, { key: 'Enter' });
    expect(onSend).not.toHaveBeenCalled();

    fireEvent.keyDown(textarea, { key: 'Enter', ctrlKey: true });
    expect(onSend).toHaveBeenCalledTimes(1);

    rerender(<FloatingPromptBox phase="prompt_sending" onSend={onSend} />);
    fireEvent.keyDown(textarea, { key: 'Enter', ctrlKey: true });
    expect(onSend).toHaveBeenCalledTimes(1);
  });
});
