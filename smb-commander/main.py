"""SMB Commander desktop shell.

C0 deliberately exposes no filesystem, network, shell, or process capabilities.
"""
from __future__ import annotations

import tkinter as tk
from tkinter import ttk


class CommanderApp:
    """Minimal informational shell; future capabilities require separate review."""

    def __init__(self, root: tk.Tk) -> None:
        self.root = root
        root.title("SMB Commander")
        root.geometry("560x360")
        root.minsize(480, 300)

        container = ttk.Frame(root, padding=18)
        container.pack(fill="both", expand=True)

        ttk.Label(
            container,
            text="SMB Commander",
            font=("Segoe UI", 18, "bold"),
        ).pack(anchor="w")

        ttk.Label(
            container,
            text="Standalone Windows companion for Synthetic Matter Bridge",
            wraplength=500,
        ).pack(anchor="w", pady=(4, 18))

        status = ttk.LabelFrame(container, text="Connection status", padding=12)
        status.pack(fill="x")

        ttk.Label(status, text="SMB server:").grid(row=0, column=0, sticky="w")
        ttk.Label(status, text="Not connected (integration not implemented)").grid(
            row=0, column=1, sticky="w", padx=(10, 0)
        )
        ttk.Label(status, text="Local capabilities:").grid(
            row=1, column=0, sticky="w", pady=(8, 0)
        )
        ttk.Label(status, text="Disabled in this foundation build").grid(
            row=1, column=1, sticky="w", padx=(10, 0), pady=(8, 0)
        )

        notice = (
            "Safety mode: no shell execution, no file access, no network listener, "
            "and no background connection are enabled."
        )
        ttk.Label(
            container,
            text=notice,
            wraplength=500,
            foreground="#8a4b08",
        ).pack(anchor="w", pady=18)

        ttk.Button(container, text="Close", command=root.destroy).pack(
            side="bottom", anchor="e"
        )


def main() -> None:
    root = tk.Tk()
    CommanderApp(root)
    root.mainloop()


if __name__ == "__main__":
    main()
