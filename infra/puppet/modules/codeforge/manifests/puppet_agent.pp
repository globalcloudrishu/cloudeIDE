# @summary Manages the Puppet agent service on Ubuntu 26.04 nodes
class codeforge::puppet_agent (
  String $puppet_server = 'master.codeforge.internal',
) {
  package { 'puppet-agent':
    ensure => installed,
  }

  exec { 'configure-puppet-agent-server':
    command => "/bin/sh -c 'grep -q \"^server = ${puppet_server}\" /etc/puppet/puppet.conf || printf \"\\n[agent]\\nserver = ${puppet_server}\\n\" >> /etc/puppet/puppet.conf'",
    unless  => "/bin/grep -q '^server = ${puppet_server}' /etc/puppet/puppet.conf",
    require => Package['puppet-agent'],
  }

  service { 'puppet':
    ensure  => running,
    enable  => true,
    require => [Package['puppet-agent'], Exec['configure-puppet-agent-server']],
  }
}
