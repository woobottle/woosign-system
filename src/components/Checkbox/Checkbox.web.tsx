/**
 * Checkbox component - Web implementation. controlled, role=checkbox.
 */
import React, {forwardRef, useCallback, useMemo, useId} from 'react';
import type {CheckboxWebProps} from './types';
import {
  getCheckboxStyles,
  checkboxDimensions,
  containerGap,
  disabledStyle,
} from './Checkbox.styles';
import {mergeStyles} from '../../core/variants';
import {cssifyWebStyles} from '../../core/utils/cssifyWebStyles';
import {useResolvedColors} from '../../core/hooks';

export const Checkbox = forwardRef<HTMLButtonElement, CheckboxWebProps>(
  function Checkbox(
    {
      checked = false,
      indeterminate = false,
      onCheckedChange,
      size = 'default',
      disabled = false,
      label,
      className,
      style,
      testID,
    },
    ref,
  ) {
    const labelId = useId();
    const handleClick = useCallback(() => {
      if (!disabled) {
        onCheckedChange?.(!checked);
      }
    }, [disabled, checked, onCheckedChange]);

    const colors = useResolvedColors();
    const s = useMemo(() => getCheckboxStyles(colors), [colors]);
    const dims = checkboxDimensions[size];
    const isOn = indeterminate || checked;
    const stateStyle = isOn ? s.boxChecked : s.boxUnchecked;
    // WCAG 2.5.8 wants a 24px target. A child that paints outside <button> is
    // not clickable in Chrome, so the extra is the button's own border, and
    // the negative margin keeps the label where the painted box put it.
    const hitSlop = Math.max(0, (24 - dims.box) / 2);
    const boxStyle = mergeStyles(
      s.boxBase,
      {width: dims.box, height: dims.box},
      stateStyle,
      {
        display: 'inline-flex',
        boxSizing: 'border-box',
        position: 'relative',
        cursor: disabled ? 'not-allowed' : 'pointer',
        padding: 0,
        transition: 'background-color 150ms ease',
      },
      hitSlop > 0 && {
        width: dims.box + hitSlop * 2,
        height: dims.box + hitSlop * 2,
        margin: -hitSlop,
        appearance: 'none',
        borderStyle: 'solid',
        borderWidth: hitSlop,
        borderColor: 'transparent',
        backgroundClip: 'padding-box',
        borderRadius: s.boxBase.borderRadius + hitSlop,
        boxShadow: `inset 0 0 0 ${s.boxBase.borderWidth}px ${stateStyle.borderColor}`,
      },
      disabled && disabledStyle,
    ) as React.CSSProperties;

    const glyphStyle = cssifyWebStyles({
      ...s.glyph,
      fontSize: dims.glyph,
      lineHeight: 1,
      pointerEvents: 'none',
    }) as React.CSSProperties;

    const containerStyle = mergeStyles(
      {display: 'inline-flex', alignItems: 'center', gap: containerGap},
      style,
    ) as React.CSSProperties;

    const labelStyle = cssifyWebStyles({
      ...s.label,
      fontSize: dims.fontSize,
      cursor: disabled ? 'not-allowed' : 'pointer',
    }) as React.CSSProperties;

    return (
      <div style={containerStyle} className={className}>
        <button
          ref={ref}
          type="button"
          role="checkbox"
          aria-labelledby={label != null ? labelId : undefined}
          aria-checked={indeterminate ? 'mixed' : checked}
          disabled={disabled}
          onClick={handleClick}
          style={boxStyle}
          data-testid={testID}>
          {isOn && (
            <span style={glyphStyle} aria-hidden>
              {indeterminate ? '–' : '✓'}
            </span>
          )}
        </button>
        {label != null && (
          <span
            id={labelId}
            style={labelStyle}
            onClick={disabled ? undefined : handleClick}>
            {label}
          </span>
        )}
      </div>
    );
  },
);

Checkbox.displayName = 'Checkbox';
