# assets

Marketplace / README artwork for Onboard Sync.

| File | Use |
| --- | --- |
| `icon-180.png` | 180×180 storefront icon declared by the Awesome DSH Plugin entry (`icon:`), square PNG with transparent rounded corners. |
| `icon-256.png` | 256×256 larger copy for README / release pages. |

Both are generated from the product's orbital brand mark (two linked orbits around a mint-to-cyan pulse on deep ink), with no external images, fonts, or third-party logos:

```powershell
# requires Python 3 + Pillow; run from repository root
python scripts/make-market-icon.py
```

The eight storefront screenshots are declared in [`../screenshots.json`](../screenshots.json); they are real screenshots from the final v10 build, documented in [`../docs/screenshots/README.md`](../docs/screenshots/README.md).
