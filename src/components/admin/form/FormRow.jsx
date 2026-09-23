"use client";

import { Children, cloneElement } from "react";

export default function FormRow({ children, bottomSpace = 20, style }) {
  const items = Children.toArray(children);
  const lastIndex = items.length - 1;
  const odd = items.length % 2 === 1;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(280px, 1fr))",
        gap: 20,
        width: "100%",
        marginBottom: bottomSpace,
        ...style,
      }}
    >
      {items.map((child, index) => {
        if (odd && index === lastIndex && child && typeof child === "object") {
          return cloneElement(child, {
            style: { ...(child.props.style || {}), gridColumn: "1 / -1" },
          });
        }

        return child;
      })}
    </div>
  );
}
