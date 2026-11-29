# Cassette Player

A desktop application experiment exploring native application packaging with a web-based interface.

## Stack

Tauri 2, Rust, React 19, Chakra UI and Webpack.

## Development

Install Node.js, Yarn, Rust and the platform prerequisites for Tauri. Then, from the repository root:

```sh
yarn install
yarn react
```

The React development server is configured for port 3000. `yarn build` bundles the frontend. The native application configuration and Rust code are in `src-tauri/`; consult its Tauri configuration before running the native build.

Historical development project; the build and platform compatibility have not been independently tested.

## 日本語

TauriとReactを利用したデスクトップアプリの技術検証です。
