#!/bin/bash

# Update Playwright visual baselines
echo "Updating visual baselines..."
npx playwright test tests/visual/capture-baselines.spec.ts --update-snapshots

echo "Visual baselines updated successfully."
