# ThreadLine Virtual Try-On Provider Setup

## Current behaviour

The Try-On screen validates the uploaded image and consent, then calls the authenticated `POST /api/try-on` endpoint. Without provider credentials, the backend returns a clearly labelled demo simulation. A demo style board is not a garment-worn-on-person result.

## What a real virtual try-on provider must do

Configure a dedicated virtual try-on service that accepts:
- the customer's person photo,
- the selected product garment image,
- the garment name or product metadata,
- explicit customer consent.

The provider must return a newly generated image showing the selected garment worn by the person. A side-by-side collage, product-only image, or text response does not satisfy this contract.

## API contract expected by the current adapter

Set these Render backend environment variables:

- `TRYON_PROVIDER_URL`: HTTPS endpoint for the provider adapter.
- `TRYON_API_KEY`: secret API key. Keep this only in Render Environment; never commit it or place it in Angular environment files.

The backend sends an authenticated JSON POST request:

```json
{
  "personImageDataUrl": "data:image/jpeg;base64,...",
  "garmentImageUrl": "https://...",
  "garmentName": "Relaxed Casual Shirt"
}
```

The provider endpoint must return JSON with an HTTPS URL for the generated result:

```json
{
  "previewImageUrl": "https://provider.example/generated/result.png"
}
```

The adapter returns that image to the frontend as `mode: "provider"`. The UI then displays the original photo beside the generated result.

## Privacy and quality requirements

- Obtain explicit consent before sending a photo to an external provider.
- Use a provider whose terms and retention policy are appropriate for user-uploaded photos.
- Do not log request bodies, image data, or API keys.
- Keep uploads size-limited and validate image content.
- Tell users that output is visual guidance and does not guarantee fit, size, fabric behaviour, or exact colour.
- Do not present the demo fallback as AI-generated.

## Deployment status

The generic HTTPS adapter is implemented, but a real provider is not active until a compatible provider endpoint and secret key are configured in Render. Choosing a provider and supplying its credentials is a separate deployment configuration step; no provider credentials are stored in this repository.
