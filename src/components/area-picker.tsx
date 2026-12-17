"use client";

import { useState } from "react";
import Link from "next/link";

const places = ["Harrow", "Hillingdon", "Brent", "Barnet", "Enfield", "Watford"];

export function AreaPicker() {
  const [place, setPlace] = useState("Harrow");
  return (
    <div>
      <div className="places" role="group" aria-label="Priority locations">
        {places.map((item) => (
          <button key={item} type="button" className="btn ghost" aria-pressed={item === place} onClick={() => setPlace(item)}>
            {item}
          </button>
        ))}
      </div>
      <div className="card area-result" style={{ marginTop: 16 }}>
        <strong>{place}</strong>
        <p>
          For a property in {place}, include its postcode, number of bedrooms and availability. Tell us about any step-free access.
        </p>
        <Link href="/get-a-rent-offer">Enquire about this area</Link>
      </div>
    </div>
  );
}
