import { useState, useEffect, useRef } from "react";
import { Form, Button, InputGroup } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSync } from "@fortawesome/free-solid-svg-icons";

interface SlugInputProps {
  value: string;
  onChange: (value: string) => void;
  sourceName: string;
  disabled?: boolean;
  isEditMode?: boolean;
}

export const SlugInput = ({ value, onChange, sourceName, disabled = false, isEditMode = false }: SlugInputProps) => {
  const [manuallyEdited, setManuallyEdited] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const onChangeRef = useRef(onChange);

  // Keep the ref up to date
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const generateSlug = (text: string): string => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '') // Remove special characters
      .replace(/[\s_-]+/g, '-') // Replace spaces, underscores with hyphens
      .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
  };

  const validateSlug = (slug: string): boolean => {
    // Slug must be URL-friendly: lowercase alphanumeric, hyphens only
    const urlFriendlyRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

    if (!slug) {
      setError("Slug is required");
      return false;
    }

    if (!urlFriendlyRegex.test(slug)) {
      setError("Slug must be lowercase letters, numbers, and hyphens only (no spaces or special characters)");
      return false;
    }

    setError(null);
    return true;
  };

  // Auto-generate slug from source name when not manually edited
  useEffect(() => {
    if (!isEditMode && !manuallyEdited && sourceName) {
      const autoSlug = generateSlug(sourceName);
      onChangeRef.current(autoSlug);
    }
  }, [sourceName, manuallyEdited, isEditMode]);

  const handleChange = (newValue: string) => {
    setManuallyEdited(true);
    onChangeRef.current(newValue);
    validateSlug(newValue);
  };

  const handleReset = () => {
    setManuallyEdited(false);
    const autoSlug = generateSlug(sourceName);
    onChangeRef.current(autoSlug);
    validateSlug(autoSlug);
  };

  // Validate on mount and when value changes externally
  useEffect(() => {
    if (value) {
      validateSlug(value);
    }
  }, [value]);

  return (
    <Form.Group className="mb-3">
      <Form.Label>Slug *</Form.Label>
      <InputGroup>
        <Form.Control
          type="text"
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          required
          disabled={disabled}
          placeholder="e.g., strategy, party-games"
          isInvalid={!!error}
        />
        {!isEditMode && manuallyEdited && (
          <Button
            variant="outline-secondary"
            onClick={handleReset}
            disabled={disabled}
            title="Reset to auto-generated slug"
          >
            <FontAwesomeIcon icon={faSync} />
          </Button>
        )}
        <Form.Control.Feedback type="invalid">
          {error}
        </Form.Control.Feedback>
      </InputGroup>
      {!error && (
        <Form.Text className="text-muted">
          {manuallyEdited ? "Manually edited - click refresh to auto-generate" : "URL-friendly identifier (auto-generated from name)"}
        </Form.Text>
      )}
    </Form.Group>
  );
};
