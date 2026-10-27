# Zerix Desktop

English | [中文](README.zh.md)

Zerix Desktop is built on DeepSeek Harness.

DeepSeek Harness (`dsh`) is an open-source agent harness developed by [DeepSeek AI](https://deepseek.com). For Easy Life republishes it under the [MIT License](LICENSE) as Zerix Desktop and distributes Zerix Desktop as a binary.

DeepSeek Harness is built on an **everything-is-a-plugin** architecture and powered by [Cordis](https://github.com/cordiverse/cordis), whose design is described in [_A Programming Paradigm for Spatiotemporal Composability_](https://arxiv.org/abs/2608.25512).

DeepSeek Harness documentation: [https://deepseek-harness.github.io/deepseek-harness/](https://deepseek-harness.github.io/deepseek-harness/)

## Developer preview

Zerix Desktop is in _developer preview_ and iterating rapidly. **THERE WILL BE COMPATIBILITY-BREAKING CHANGES.**

Review the [safety notice](SAFETY.md) before running the project.

## Run

### Run the installed binary

Install Zerix Desktop from the Zerix site. The terminal command is `zerix`, with `zrx` registered as a short alias for the same command; if the command is not on your `PATH`, open **Manage zerix Command…** in the application to register it. Start the Web UI with:

```sh
zerix web
```

The command starts the Web UI at `http://127.0.0.1:3080` by default and opens it in the default browser for a local launch. An SSH launch only prints the host URL because the SSH client or editor owns the local forwarded address. Pass `--no-open` to run the server without opening a browser. See [Web UI guide](docs/user/guide/index.md).

### Run from source

To run from a repository checkout:

```sh
git clone https://github.com/albasyir-group/zerix-desktop.git
cd zerix-desktop
pnpm install
pnpm run build
pnpm zerix web
```

`pnpm run build` prepares the repository artifacts. `pnpm zerix web` uses those built artifacts without rebuilding.

## Community and support

- Submit Zerix Desktop feedback or bug reports through [GitHub Issues](https://github.com/albasyir-group/zerix-desktop/issues).
- Add the upstream [`dsh-plugin`](https://github.com/topics/dsh-plugin) topic to your plugin repository for discoverability in the DeepSeek Harness ecosystem.
- Join the <a href="https://discord.gg/4MrtZUhpxg">DeepSeek Harness Discord community</a>, the community of the upstream project.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Development

Start with the [development guide](docs/development.md) and [architecture documentation](docs/architecture.md).

`pnpm run dev:web` builds, serves, and rebuilds client bundles on source edits in one terminal, and `make help` lists the matching Make targets for Web and Desktop; the guide's application commands section owns the full table.

For agents, follow [AGENTS.md](AGENTS.md).

## Citation

Zerix Desktop is derived from DeepSeek Harness. Cite the upstream project as:

```bibtex
@misc{deepseek-harness2026,
  title={DeepSeek Harness: Everything is a Plugin},
  author={DeepSeek-AI},
  year={2026},
  publisher={GitHub},
  howpublished={\url{https://github.com/deepseek-ai/deepseek-harness}},
}
```

## License

[MIT](LICENSE)

Zerix Desktop is distributed under the [MIT License](LICENSE) with the upstream copyright and permission notice retained. Third-party dependencies and their licenses are disclosed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
