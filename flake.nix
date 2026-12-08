{
  description = "atopos development environment";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";

  outputs = { self, nixpkgs }:
    let
      systems = [ "x86_64-linux" "aarch64-linux" ];
      forAllSystems = f:
        nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});
    in
    {
      devShells = forAllSystems (pkgs: {
        default = pkgs.mkShell {
          packages = with pkgs; [
            bun # package manager and runtime
            nodejs # node_modules/.bin/{lefthook,nano-staged} are #!/usr/bin/env node
            just # the root justfile
          ];

          # The locked version, readable with `nix eval` once the flake moves.
          BUN_VERSION = pkgs.bun.version;
        };
      });
    };
}
