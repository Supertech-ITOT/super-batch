# SuperBatch installer build (TypeScript)

This folder contains the modular TypeScript build orchestration files.

## Install

From the `apps` directory, install `tsx` as a development dependency:

```bash
npm install --save-dev tsx
```

Add this script to the existing `apps/package.json` scripts:

```json
"build:all": "tsx installer/build-dist.ts"
```

Then run:

```bash
npm run build:all
```

## Add a microservice

Edit `installer/scripts/config.ts` and add its folder name to `SERVICES`.
Each service is expected to have:
- a Maven wrapper (`mvnw.cmd` on Windows or `mvnw` on Unix),
- a Spring Boot `target` JAR after packaging,
- `src/main/resources/application.properties`.

## Installer requirements

- The installer stage requires Windows and Inno Setup.
- Ensure `ISCC.exe` is on PATH, or set `ISCC_PATH` to its full executable path.
- `setup.iss` must exist at `apps/installer/setup.iss`.
- Configure `setup.iss` to read files from `dist` and write its installer output to the desired `out` directory.

## Notes

- The desktop stage retains the expected output `desktop/release/win-unpacked`.
- The frontend stage expects Next.js `output: "standalone"` and `.next/static`.
- The build is sequential: services, frontend, desktop, then Inno Setup.
- This package contains build scripts only; it does not include application source code or `setup.iss`.
