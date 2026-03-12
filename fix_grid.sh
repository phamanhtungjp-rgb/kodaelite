#!/bin/bash
CSS_FILE="/opt/kodabot/src/app/globals.css"

# Remove any old broken pricing-grid rules
sed -i '/^\.pricing-grid {/d' $CSS_FILE

# Append the correct rule
cat << 'CSS' >> $CSS_FILE

/* ADDING PRICING GRID EXPLICITLY */
.pricing-grid {
  display: grid !important;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)) !important;
  gap: 2rem !important;
  margin-top: 3rem !important;
}
CSS
