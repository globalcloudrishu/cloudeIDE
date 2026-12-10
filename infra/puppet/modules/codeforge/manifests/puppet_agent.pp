# @summary Manages the Puppet agent service on Ubuntu 26.04 nodes
class codeforge::puppet_agent (
  String $puppet_server = 'master.codeforge.internal',
) {
  package { 'puppet-agent':
    ensure => installed,
  }

  ini_setting { 'puppet_agent_server':
    ensure  => present,
    path    => '/etc/puppet/puppet.conf',
    section => 'agent',
    setting => 'server',
    value   => $puppet_server,
    require => Package['puppet-agent'],
  }

  service { 'puppet':
    ensure  => running,
    enable  => true,
    require => Package['puppet-agent'],
  }
}
