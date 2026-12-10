# CodeForge Puppet Site Manifest (Ubuntu 26.04 LTS / resolute)
# Node inventory:
#   - master  (ip-172-31-32-109, 172.31.32.109) -> Puppet Server
#   - client1 (ip-172-31-32-89,  172.31.32.89)  -> CodeForge Application Server
#   - client2 (ip-172-31-45-253, 172.31.45.253) -> Nagios Monitoring Server

node /^master/, /^ip-172-31-32-109/ {
  include codeforge::puppet_server
  include codeforge::puppet_agent
}

node /^client1/, /^ip-172-31-32-89/ {
  include codeforge::puppet_agent
  include codeforge::app_node
}

node /^client2/, /^ip-172-31-45-253/ {
  include codeforge::puppet_agent
  include codeforge::monitoring_node
}

node default {
  notify { 'Unclassified node — verify certname/hostname matches master, client1, or client2': }
}
