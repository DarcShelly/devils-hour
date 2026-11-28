import re
s=open('src.html').read()
def js(path): return open(path).read().replace('</script','<\\/script')
s=s.replace('<script>/*MQTT*/</script>','<script>'+js('node_modules/mqtt/dist/mqtt.min.js')+'</script>')
s=s.replace('<script>/*QR*/</script>','<script>'+js('node_modules/qrcode-generator/qrcode.js')+'</script>')
s=s.replace('<script>/*APP*/</script>','<script>'+js('app.js')+'</script>')
open('app/index.html','w').write(s)
print(len(s))
