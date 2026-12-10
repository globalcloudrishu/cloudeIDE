# @summary Puppet Server configuration on MASTER (Ubuntu 26.04 native puppetserver)
class codeforge::puppet_server {
  package { 'puppetserver':
    ensure => installed,
  }

  service { 'puppetserver':
    ensure  => running,
    enable  => true,
    require => Package['puppetserver'],
  }
}
