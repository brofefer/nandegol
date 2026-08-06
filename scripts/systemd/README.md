# Unidades systemd para la VPS

Copiar a `/etc/systemd/system/`, ajustar `WorkingDirectory`, `User` y la ruta de
`EnvironmentFile`, y luego:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now nandegol.service
sudo systemctl enable --now nandegol-vivo.timer
sudo systemctl enable --now nandegol-diaria.timer
sudo systemctl enable --now nandegol-cola.timer
sudo systemctl enable --now nandegol-respaldo.timer
sudo systemctl enable --now nandegol-limpieza.timer
```

Para ver que se ejecuto y con que resultado:

```bash
systemctl list-timers 'nandegol*'
journalctl -u nandegol-diaria.service -n 50
```

Los timers usan `Persistent=true` donde corresponde, de modo que una ejecucion
perdida por reinicio se recupere al arrancar en lugar de saltearse.
